import {
  CanvasTexture, Color, Fog, InstancedMesh, MathUtils, Mesh, MeshStandardMaterial,
  Object3D, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { onTilt, tilt } from '../../shared/motion/tilt';
import { createView } from '../../shared/motion/view';

const COLORS = ['#dcc087', '#eef1ec', '#8dbba7', '#3b8068'];
const BETWEEN = '#87938e';
const ANGLES = [0.75, -0.55, 0.6, -0.5];
const LIFT = 0.2; // How far the steps of the role in view stand up.
const HOP = 3; // Months the ball clears in one bounce.
const month = (text: string) => {
  const [y, m] = text.split('-').map(Number);
  return y! * 12 + m! - 1;
};

/** The career as a staircase: one step per month, plain grey where there was no job. */
export function createCareer(canvas: HTMLCanvasElement, still: boolean) {
  const now = new Date();
  const items = [...document.querySelectorAll<HTMLElement>('[data-role]')];
  const spans = items.map((el) => ({
    from: month(el.dataset.start!),
    to: el.dataset.end ? month(el.dataset.end) : now.getFullYear() * 12 + now.getMonth(),
  }));
  const first = Math.min(...spans.map((s) => s.from));
  const last = Math.max(...spans.map((s) => s.to));
  const roles = spans.map((s) => ({ from: s.from - first, to: Math.max(s.to, s.from) - first }));

  const at = (i: number, out = new Vector3()) => out.set(Math.sin(i * 0.085) * 2.9, i * 0.15, i * -0.5);
  const heading = (i: number) => Math.atan2(Math.cos(i * 0.085) * 0.2465, -0.5);

  // Months outside every role get the last colour, which belongs to no role.
  const steps = Array.from({ length: last - first + 1 }, (_, i) => {
    const role = roles.findIndex((r) => i >= r.from && i <= r.to);
    return { role: role < 0 ? roles.length : role, i, lift: 0 };
  });
  const mesh = new InstancedMesh(
    new RoundedBoxGeometry(2.5, 0.46, 0.5, 3, 0.07),
    new MeshStandardMaterial({ roughness: 0.4, metalness: 0.06 }),
    steps.length,
  );
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const ball = new Mesh(new SphereGeometry(0.3, 40, 24), new MeshStandardMaterial({ color: '#ffffff', roughness: 0.16, metalness: 0.1 }));
  ball.castShadow = true;

  // The month in view: the middle of each role as its card passes the middle of the screen.
  const stops = roles.map((r) => (r.from + r.to) / 2);
  const progress = () => {
    const middle = innerHeight / 2;
    const centers = items.map((el) => {
      const b = el.getBoundingClientRect();
      return b.top + b.height / 2;
    });
    if (middle <= centers[0]!) return 0;
    for (let n = 0; n < centers.length - 1; n++) {
      if (middle < centers[n + 1]!) return n + (middle - centers[n]!) / (centers[n + 1]! - centers[n]!);
    }
    return centers.length - 1;
  };
  const mix = (list: number[], f: number) => {
    const n = Math.min(Math.floor(f), list.length - 2);
    return MathUtils.lerp(list[n]!, list[n + 1]!, MathUtils.smoothstep(f - n, 0, 1));
  };

  let f = still ? 1 : progress();
  let previous = f;
  let pace = 0; // 0 at rest, 1 at full speed. Smoothed, so the bounce swells and dies away.
  let built = still ? 1 : 0; // The staircase assembles once, when it is first seen.
  const dummy = new Object3D();
  const target = new Vector3();
  const p = new Vector3();
  const colors = [...COLORS.slice(0, roles.length), BETWEEN].map((c) => new Color(c));
  const dimmed = colors.map((c) => c.clone().lerp(new Color('#052820'), 0.62));
  const tint = new Color();
  let distance = 9;
  let look = 0;

  const rise = (away: number) => 1 - (1 - MathUtils.clamp(built * 2.2 - away * 0.045, 0, 1)) ** 3;

  const step = (dt: number) => {
    const goal = still ? 1 : progress();
    f += (goal - f) * (1 - Math.exp(-dt * 5));
    const speed = Math.min(1, (Math.abs(f - previous) / Math.max(dt, 0.008)) * 1.6);
    pace += (speed - pace) * (1 - Math.exp(-dt * 9));
    previous = f;
    if (built > 0 || canvas.getBoundingClientRect().top < innerHeight * 0.7) built = Math.min(1, built + dt / 1.8);
    const m = mix(stops, f);
    const active = Math.round(f);
    let settling = pace > 0.004 || (built > 0 && built < 1);
    const air = Math.abs(Math.sin((m * Math.PI) / HOP));
    // The step under the ball gives way a little, more so on landing.
    const dip = (away: number) => Math.exp(-away * away) * (0.05 + 0.12 * pace * (1 - air));

    steps.forEach((s, n) => {
      const away = Math.abs(s.i - m);
      const want = s.role === active || away < 3 ? 1 : 0;
      // Steps near the ball answer first, so each role lights up as a wave.
      s.lift = dt ? s.lift + (want - s.lift) * (1 - Math.exp((-dt * 11) / (1 + away * 0.12))) : want;
      if (Math.abs(want - s.lift) > 0.01) settling = true;
      at(s.i, dummy.position);
      dummy.position.y += s.lift * LIFT - dip(away) - (1 - rise(away)) * 6;
      dummy.rotation.y = heading(s.i);
      dummy.updateMatrix();
      mesh.setMatrixAt(n, dummy.matrix);
      mesh.setColorAt(n, tint.lerpColors(dimmed[s.role]!, colors[s.role]!, s.lift));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;

    // The ball stretches in the air and flattens as it lands.
    const squash = pace * (0.2 * (1 - air) ** 3 - 0.1 * air);
    ball.scale.set(1 + squash / 2, 1 - squash, 1 + squash / 2);
    at(m, ball.position);
    ball.position.y += 0.23 + LIFT - dip(0) + 0.3 * (1 - squash) + air * 1.1 * pace + (1 - rise(0)) * 5;

    at(m, target);
    // Tilting the phone walks the camera round the stairs.
    look += (tilt.side - look) * (1 - Math.exp(-dt * 4));
    const angle = mix(ANGLES, f) + look * 0.8;
    // Between two roles the camera draws back to show the climb.
    const back = distance * (1 + 0.16 * Math.sin((f % 1) * Math.PI));
    view.camera.position.set(target.x + Math.sin(angle) * back, target.y + back * 0.5, target.z + Math.cos(angle) * back);
    view.camera.lookAt(p.copy(target).setY(target.y + 0.3));
    view.sun.position.set(target.x + 5, target.y + 9, target.z + 4);
    view.sun.target.position.copy(target);
    return settling || Math.abs(tilt.side - look) > 0.004 || Math.abs(goal - f) > 0.0008;
  };

  const view = createView(canvas, {
    fov: 38,
    step,
    resize: (w, h) => {
      const wide = innerWidth >= 1024;
      distance = wide ? 9.5 : 13.5;
      if (wide) view.camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
      else view.camera.setViewOffset(w, h, 0, h * 0.24, w, h);
    },
  });
  view.scene.fog = new Fog('#052820', 13, 32);
  Object.assign(view.sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 30 });
  view.scene.add(mesh, ball);

  // A year beside each January. Phones have no room for them; the cards give the dates.
  for (let y = Math.ceil(first / 12); innerWidth >= 768 && y * 12 <= last; y++) {
    const label = document.createElement('canvas');
    label.width = 256;
    label.height = 96;
    const c = label.getContext('2d')!;
    c.font = "500 88px 'Newsreader Variable', serif";
    c.fillStyle = '#ffffff';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(String(y), 128, 52);
    const map = new CanvasTexture(label);
    map.colorSpace = SRGBColorSpace;
    const sprite = new Sprite(new SpriteMaterial({ map, transparent: true, toneMapped: false }));
    sprite.scale.set(1.35, 0.506, 1);
    const i = y * 12 - first;
    at(i, sprite.position);
    sprite.position.x += Math.cos(heading(i)) * -1.95;
    sprite.position.z -= Math.sin(heading(i)) * -1.95;
    sprite.position.y += 0.35;
    view.scene.add(sprite);
  }
  step(0);
  if (still) return;
  addEventListener('scroll', view.wake, { passive: true });
  onTilt(() => { if (Math.abs(tilt.side - look) > 0.01) view.wake(); });
}
