import {
  Color, DirectionalLight, HemisphereLight, NeutralToneMapping, PCFShadowMap,
  PerspectiveCamera, Scene, WebGLRenderer,
} from 'three';

export interface View {
  scene: Scene;
  camera: PerspectiveCamera;
  sun: DirectionalLight;
  /** Ask for frames. Rendering stops again when `step` reports that nothing moves. */
  wake(): void;
}

/** Shared set-up. Draws only while something moves and the canvas is on screen. */
export function createView(
  canvas: HTMLCanvasElement,
  { fov, step, resize }: { fov: number; step: (dt: number) => boolean; resize?: (w: number, h: number) => void },
): View {
  const small = innerWidth < 768;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  scene.add(new HemisphereLight(new Color('#ffffff'), new Color('#1c4a3e'), 1.9));
  const sun = new DirectionalLight('#ffffff', 2.1);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 512 : 1024);
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  const camera = new PerspectiveCamera(fov, 1, 0.1, 80);
  // Shaders compile in the background; nothing is drawn before they are ready.
  let ready = false;
  let visible = false;
  let running = false;
  let last = 0;
  const frame = (now: number) => {
    // A frame can carry a time from before `wake`, so the step is kept above zero.
    const dt = Math.min(Math.max((now - last) / 1000, 0.001), 0.05);
    last = now;
    const moving = step(dt);
    renderer.render(scene, camera);
    if (moving && visible && !document.hidden) requestAnimationFrame(frame);
    else running = false;
  };
  const wake = () => {
    if (!ready || running || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  };
  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    resize?.(w, h);
    camera.updateProjectionMatrix();
    if (ready && !running) {
      step(0);
      renderer.render(scene, camera);
    }
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    wake();
  }).observe(canvas);
  document.addEventListener('visibilitychange', wake);
  // Runs after the caller has added its objects.
  setTimeout(async () => {
    step(0);
    await renderer.compileAsync(scene, camera);
    ready = true;
    renderer.render(scene, camera);
    canvas.classList.remove('opacity-0');
    wake();
  });
  return { scene, camera, sun, wake };
}
