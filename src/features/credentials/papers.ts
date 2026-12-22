import { CylinderGeometry, EdgesGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createView } from '../../shared/motion/view';

/** A spiral stair with one tread per CA paper: solid when passed, an outline when still to come. */
export function createPapers(canvas: HTMLCanvasElement, still: boolean) {
  const completed = Number(canvas.dataset.completed);
  const total = Number(canvas.dataset.total);
  const rise = 0.27;
  const spiral = new Group();
  const treads: Group[] = [];
  const shape = new RoundedBoxGeometry(1.5, 0.17, 0.62, 3, 0.05);
  const passed = new MeshStandardMaterial({ color: '#93c83d', roughness: 0.38, metalness: 0.2 });
  const newest = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.34, metalness: 0.05 });
  const ahead = new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.07, depthWrite: false });
  const outline = new LineBasicMaterial({ color: '#86a8e6' });
  const edges = new EdgesGeometry(new RoundedBoxGeometry(1.5, 0.17, 0.62, 1, 0.01), 30);

  for (let i = 0; i < total; i++) {
    const tread = new Group();
    const done = i < completed;
    const mesh = new Mesh(shape, done ? (i === completed - 1 ? newest : passed) : ahead);
    mesh.castShadow = mesh.receiveShadow = done;
    mesh.position.x = 0.86;
    tread.add(mesh);
    if (!done) {
      const line = new LineSegments(edges, outline);
      line.position.x = 0.86;
      tread.add(line);
    }
    tread.rotation.y = i * -0.46;
    tread.userData.y = (i - (total - 1) / 2) * rise;
    treads.push(tread);
    spiral.add(tread);
  }
  const pole = new Mesh(new CylinderGeometry(0.1, 0.1, total * rise + 0.2, 24), passed);
  pole.castShadow = true;
  spiral.add(pole);

  // Treads land one by one as the reader climbs the timeline beside the spiral.
  const climb = document.querySelector<HTMLElement>('[data-climb]')!;
  const reached = () => {
    const wide = innerWidth >= 1024;
    const box = (wide ? climb : canvas).getBoundingClientRect();
    const from = innerHeight * (wide ? 0.75 : 0.95);
    const length = wide ? Math.max(1, box.height - innerHeight * 0.35) : innerHeight * 0.55;
    return Math.min(1, Math.max(0, (from - box.top) / length));
  };
  const down: number[] = treads.map(() => (still ? 1 : 0));
  let dragged = 0;
  let turn = 0;
  const step = (dt: number) => {
    const p = still ? 1 : reached();
    let moving = false;
    treads.forEach((t, i) => {
      const want = p * (total + 1) > i + 0.5 ? 1 : 0;
      down[i] = down[i]! + (want - down[i]!) * (1 - Math.exp(-dt * 7));
      if (Math.abs(want - down[i]!) > 0.004) moving = true;
      t.position.y = t.userData.y + (1 - down[i]!) * 6;
      t.visible = down[i]! > 0.03;
    });
    const goal = (still ? 0.4 : p * 4.2 - 3.4) + dragged;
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
}
