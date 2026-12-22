import {
  BoxGeometry, Color, DirectionalLight, DynamicDrawUsage, Group, HemisphereLight,
  InstancedMesh, MathUtils, MeshStandardMaterial, Object3D, PerspectiveCamera,
  Quaternion, Scene, Vector3, WebGLRenderer, CubicBezierCurve3, CurvePath,
} from 'three';

// Loose ledger entries reconcile into an audit tick (`gather` 0 to 1), then
// re-form as a ledger of moving balances (`ledger` 0 to 1).
export interface EntryScene {
  state: { gather: number; ledger: number };
  setPaused(paused: boolean): void;
  renderOnce(): void;
}

const COLORS = ['#ffffff', '#cbd6e6', '#8fc9b4', '#4f9c84'];
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => n * n * (3 - 2 * n);

function tickCurve() {
  const p = (x: number, y: number) => new Vector3((x - 12.2) * 0.2, (11.8 - y) * 0.2, 0);
  const path = new CurvePath<Vector3>();
  path.add(new CubicBezierCurve3(p(3, 13.2), p(5, 14.6), p(6.8, 17.2), p(8.2, 20.4)));
  path.add(new CubicBezierCurve3(p(8.2, 20.4), p(10.8, 13.4), p(15.4, 7.2), p(21.4, 3.2)));
  return path;
}

export function createEntryScene(
  canvas: HTMLCanvasElement,
  { still = false, centered = false } = {},
): EntryScene {
  const small = window.innerWidth < 768;
  // In the hero, loose entries start clear of the text: right of it, or above it on narrow screens.
  const looseX = centered || window.innerWidth < 1024 ? [-8.5, 8.5] : [-2.6, 8];
  const looseY = centered || window.innerWidth >= 1024 ? [-5.5, 5.5] : [-1.8, 6];
  const count = small ? 420 : 900;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !small, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));

  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.z = 10;
  scene.add(new HemisphereLight('#ffffff', '#14284b', 1.5));
  const key = new DirectionalLight('#ffffff', 2.6);
  key.position.set(4, 6, 7);
  const rim = new DirectionalLight('#8fc9b4', 3);
  rim.position.set(-6, -2, -3);
  scene.add(key, rim);

  const rig = new Group();
  scene.add(rig);
  const mesh = new InstancedMesh(
    new BoxGeometry(0.2, 0.075, 0.2),
    new MeshStandardMaterial({ roughness: 0.42, metalness: 0.08 }),
    count,
  );
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  rig.add(mesh);

  // Where each entry sits in the three formations.
  const curve = tickCurve();
  const columns = small ? 14 : 20;
  const rows = Math.ceil(count / columns);
  const up = new Vector3(0, 1, 0);
  const color = new Color();
  const entries = Array.from({ length: count }, (_, i) => {
    const u = Math.random();
    const tangent = curve.getTangentAt(u);
    const width = MathUtils.lerp(0.24, 0.36, Math.sin(u * Math.PI));
    const tick = curve
      .getPointAt(u)
      .add(new Vector3(-tangent.y, tangent.x, 0).multiplyScalar(MathUtils.randFloatSpread(width * 2)));
    tick.z = MathUtils.randFloatSpread(0.7);

    const col = i % columns;
    const row = Math.floor(i / columns);
    mesh.setColorAt(i, color.set(COLORS[Math.floor(Math.random() ** 1.3 * COLORS.length)]!));
    return {
      loose: new Vector3(MathUtils.randFloat(looseX[0]!, looseX[1]!), MathUtils.randFloat(looseY[0]!, looseY[1]!), MathUtils.randFloat(-7, 3)),
      looseTurn: new Quaternion().random(),
      tick,
      tickTurn: new Quaternion().setFromUnitVectors(up, tangent),
      // A gap after every fifth column, as on a ruled ledger page.
      ledger: new Vector3((col - columns / 2) * 0.26 + Math.floor(col / 5) * 0.16 - 0.24, 0, (row - rows / 2) * 0.26),
      ledgerTurn: new Quaternion(),
      delay: Math.random(),
      phase: Math.random() * Math.PI * 2,
    };
  });

  const state = { gather: still ? 1 : 0, ledger: 0 };
  const dummy = new Object3D();
  const pointer = { x: 0, y: 0, active: false };
  const eased = { x: 0, y: 0 };
  const local = new Vector3();
  const away = new Vector3();
  let time = 0;
  let wide = true;

  function draw() {
    const l = smooth(clamp01(state.ledger));
    if (centered) {
      rig.position.set(0, 0, 0);
      rig.scale.setScalar(1.35);
    } else if (wide) {
      rig.position.set(MathUtils.lerp(2.35, -2.5, l), MathUtils.lerp(0, -0.5, l), 0);
      rig.scale.setScalar(1);
    } else {
      rig.position.set(MathUtils.lerp(0.55, 0, l), MathUtils.lerp(2.05, 0.6, l), 0); // Clear of the photo.
      rig.scale.setScalar(MathUtils.lerp(0.56, 0.75, l));
    }
    rig.rotation.set(
      MathUtils.lerp(0, 0.62, l) - eased.y * 0.18,
      Math.sin(time * 0.45) * 0.32 * (1 - l) + l * (0.55 + Math.sin(time * 0.2) * 0.12) + eased.x * 0.35,
      0,
    );
    rig.updateMatrixWorld();

    if (pointer.active) {
      local.set(eased.x * camera.aspect * 3.44, eased.y * 3.44, 0);
      rig.worldToLocal(local);
    }

    for (let i = 0; i < count; i++) {
      const e = entries[i]!;
      const g = smooth(clamp01(state.gather * 1.7 - e.delay * 0.7));
      const m = smooth(clamp01(state.ledger * 1.6 - e.delay * 0.6));

      dummy.position.lerpVectors(e.loose, e.tick, g);
      dummy.quaternion.slerpQuaternions(e.looseTurn, e.tickTurn, g);
      // Swirl on the way in.
      const swirl = Math.sin(g * Math.PI) * 1.1;
      dummy.position.x += Math.cos(e.phase + g * 5) * swirl;
      dummy.position.y += Math.sin(e.phase + g * 5) * swirl;
      dummy.position.z += Math.sin(time * 1.2 + e.phase) * 0.05;

      dummy.position.lerp(e.ledger, m);
      dummy.quaternion.slerp(e.ledgerTurn, m);
      const balance =
        1 + (Math.sin(e.ledger.x * 1.5 + time * 0.9) + Math.cos(e.ledger.z * 1.1 - time * 0.7) + 2) * 2.6;
      dummy.scale.set(1, MathUtils.lerp(1, balance, m), 1);
      dummy.position.y += m * balance * 0.0375;

      if (pointer.active && m < 1) {
        away.subVectors(dummy.position, local).setZ(0);
        const d = away.length();
        if (d < 0.9 && d > 0.001) {
          const push = (1 - d / 0.9) ** 2 * 0.6 * g * (1 - m);
          dummy.position.addScaledVector(away, push / d);
          dummy.position.z += push * 1.5;
        }
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wide = window.innerWidth >= 1024;
    draw();
  }

  let paused = false;
  let visible = false;
  let running = false;
  let last = 0;
  function frame(now: number) {
    if (!visible || document.hidden) {
      running = false;
      return;
    }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!paused) {
      time += dt;
      const k = 1 - Math.exp(-dt * 5);
      eased.x += (pointer.x - eased.x) * k;
      eased.y += (pointer.y - eased.y) * k;
    }
    draw();
    requestAnimationFrame(frame);
  }
  function start() {
    if (still || running || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  new ResizeObserver(resize).observe(canvas);
  resize();
  if (!still) {
    new IntersectionObserver(([entry]) => {
      visible = entry!.isIntersecting;
      start();
    }).observe(canvas);
    document.addEventListener('visibilitychange', start);
    if (matchMedia('(hover: hover)').matches) {
      window.addEventListener('pointermove', (e) => {
        const box = canvas.getBoundingClientRect();
        pointer.x = MathUtils.clamp(((e.clientX - box.left) / box.width) * 2 - 1, -1, 1);
        pointer.y = MathUtils.clamp(1 - ((e.clientY - box.top) / box.height) * 2, -1, 1);
        pointer.active = true;
      }, { passive: true });
    }
  }

  return { state, setPaused: (p) => { paused = p; }, renderOnce: draw };
}
