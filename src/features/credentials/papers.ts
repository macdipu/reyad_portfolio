import { Color, CylinderGeometry, EdgesGeometry, Group, LineBasicMaterial, LineSegments, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { onTilt, tilt } from '../../shared/motion/tilt';
import { createView } from '../../shared/motion/view';

/** A spiral stair with one tread per CA paper: solid when passed, an outline when still to come. */
export function createPapers(canvas: HTMLCanvasElement, still: boolean) {
  const completed = Number(canvas.dataset.completed);
  const total = Number(canvas.dataset.total);
  const rise = 0.27;
  const spiral = new Group();
  const treads: Group[] = [];
  const shape = new RoundedBoxGeometry(1.5, 0.17, 0.62, 3, 0.05);
  // Passed treads lighten from deep emerald to jade as they climb. The newest one turns gold.
  const low = new Color('#0a4033');
  const high = new Color('#4c9f84');
  const gold = new Color('#d9b264');
  const passed = Array.from({ length: completed }, (_, i) => new MeshStandardMaterial({ color: low.clone().lerp(high, i / Math.max(1, completed - 1)), roughness: 0.36, metalness: 0.08 }));
  const newest = passed[completed - 1];
  const ahead = new MeshBasicMaterial({ color: '#0d4c3d', transparent: true, opacity: 0.07, depthWrite: false });
  const outline = new LineBasicMaterial({ color: '#0d4c3d' });
  const edges = new EdgesGeometry(new RoundedBoxGeometry(1.5, 0.17, 0.62, 1, 0.01), 30);

  for (let i = 0; i < total; i++) {
    const tread = new Group();
    const done = i < completed;
    const mesh = new Mesh(shape, done ? passed[i] : ahead);
    mesh.castShadow = mesh.receiveShadow = done;
    mesh.position.x = 0.86;
    tread.add(mesh);
    if (!done) {
      const line = new LineSegments(edges, outline);
      line.position.x = 0.86;
      tread.add(line);
    }
    tread.userData.y = (i - (total - 1) / 2) * rise;
    treads.push(tread);
    spiral.add(tread);
  }
  const height = total * rise + 0.2;
  const pole = new Mesh(new CylinderGeometry(0.075, 0.075, height, 32).translate(0, height / 2, 0), new MeshStandardMaterial({ color: '#052820', roughness: 0.28, metalness: 0.25 }));
  pole.position.y = -height / 2;
  pole.castShadow = true;
  spiral.add(pole);

  // The stair unfolds as the reader climbs the timeline beside it: each tread swings
  // out of the one below on a soft spring, and the pole grows with them.
  const climb = document.querySelector<HTMLElement>('[data-climb]')!;
  const reached = () => {
    const wide = innerWidth >= 1024;
    const box = (wide ? climb : canvas).getBoundingClientRect();
    const from = innerHeight * (wide ? 0.75 : 0.95);
    const length = wide ? Math.max(1, box.height - innerHeight * 0.35) : innerHeight * 0.55;
    return Math.min(1, Math.max(0, (from - box.top) / length));
  };
  const open: number[] = treads.map(() => (still ? 1 : 0));
  const speed: number[] = treads.map(() => 0);
  let dragged = 0;
  let turn = 0;
  const TILT_TURN = 2.2;
  let tilted = 0;
  const step = (dt: number) => {
    const p = still ? 1 : reached();
    let moving = false;
    treads.forEach((t, i) => {
      const want = p * (total + 1) > i + 0.5 ? 1 : 0;
      speed[i] = speed[i]! + ((want - open[i]!) * 60 - speed[i]! * 12) * dt;
      open[i] = open[i]! + speed[i]! * dt;
      if (Math.abs(want - open[i]!) > 0.002 || Math.abs(speed[i]!) > 0.01) moving = true;
      const o = Math.max(0.001, open[i]!);
      t.visible = o > 0.02;
      t.scale.x = o;
      t.rotation.y = i * -0.46 + (1 - o) * 0.9;
      t.position.y = t.userData.y - (1 - o) * rise;
    });
    pole.scale.y = Math.max(0.04, Math.min(1, open.reduce((a, b) => a + b, 0) / total));
    newest?.color.lerpColors(high, gold, MathUtils.smoothstep(open[completed - 1]!, 0.6, 1));
    tilted = tilt.side;
    const goal = (still ? 0.4 : p * 4.2 - 3.4) + dragged - tilted * TILT_TURN;
    turn += (goal - turn) * (1 - Math.exp(-dt * 4));
    if (still || !dt) turn = goal;
    spiral.rotation.y = turn;
    return moving || Math.abs(goal - turn) > 0.002;
  };
  const view = createView(canvas, {
    fov: 26,
    step,
    resize: (w, h) => {
      const back = Math.max(1, 0.86 / (w / h));
      view.camera.position.set(0, 4.6 * back, 12 * back);
      view.camera.lookAt(0, 0, 0);
    },
  });
  view.sun.position.set(4, 8, 5);
  Object.assign(view.sun.shadow.camera, { left: -3, right: 3, top: 4, bottom: -4 });
  view.scene.add(spiral);
  if (still) return;

  let from: number | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    from = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (from === null) return;
    dragged += (e.clientX - from) * 0.022;
    from = e.clientX;
    view.wake();
  });
  const release = () => { from = null; };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  addEventListener('scroll', view.wake, { passive: true });
  onTilt(() => { if (Math.abs(tilt.side - tilted) > 0.01) view.wake(); });
}
