// The ID card is a damped pendulum: dragging sets its angle, scrolling pushes it,
// and on phones tilting the device changes which way is down.
const LIMIT = 0.75;
// Tilt is softened so the card stays on a narrow screen.
const TILT_LIMIT = 0.17;

export function hangBadge(rig: HTMLElement) {
  const card = rig.querySelector<HTMLElement>('[data-badge-card]')!;
  const clamp = (v: number, max: number) => Math.min(max, Math.max(-max, v));
  let angle = 0;
  let speed = 0;
  let pull = 0;
  let pullSpeed = 0;
  let grab: { angle: number; y: number } | null = null;
  let aim = 0;
  let aimPull = 0;
  // From the motion sensor: the angle the card hangs at, and its lean towards or away from the viewer.
  let rest = 0;
  let lean = 0;
  let aimLean = 0;
  let last = 0;
  let running = false;

  const pointerAngle = (e: PointerEvent) => {
    const top = rig.parentElement!.getBoundingClientRect();
    return -Math.atan2(e.clientX - (top.left + top.width / 2), Math.max(60, e.clientY - top.top));
  };
  const frame = (t: number) => {
    const dt = Math.min(0.032, (t - last) / 1000 || 0.016);
    last = t;
    // Held: follow the hand. Free: gravity and air.
    speed += (grab ? (aim - angle) * 160 - speed * 20 : -Math.sin(angle - rest) * 24 - speed * 1.5) * dt;
    angle = clamp(angle + speed * dt, LIMIT);
    pullSpeed += ((aimPull - pull) * 200 - pullSpeed * 16) * dt;
    pull += pullSpeed * dt;
    lean += (aimLean - lean) * Math.min(1, dt * 9);
    running = !!grab || Math.abs(aimLean - lean) > 0.05 || Math.abs(angle - rest) + Math.abs(speed) > 0.002 || Math.abs(pull) + Math.abs(pullSpeed) > 0.2;
    if (!running) {
      angle = rest;
      lean = aimLean;
      speed = pull = pullSpeed = 0;
    }
    rig.style.transform = running || angle ? `translateY(${pull.toFixed(2)}px) rotate(${angle.toFixed(4)}rad)` : '';
    card.style.transform = running || lean ? `perspective(1100px) rotateX(${lean.toFixed(2)}deg) rotateY(${clamp(speed * 9, 28).toFixed(2)}deg)` : '';
    if (running) requestAnimationFrame(frame);
  };
  const wake = () => {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  };

  card.addEventListener('pointerdown', (e) => {
    rig.style.animation = 'none';
    grab = { angle: pointerAngle(e) - angle, y: e.clientY - pull };
    aim = angle;
    card.setPointerCapture(e.pointerId);
    wake();
  });
  card.addEventListener('pointermove', (e) => {
    if (!grab) return;
    aim = clamp(pointerAngle(e) - grab.angle, LIMIT);
    aimPull = Math.min(50, Math.max(-24, (e.clientY - grab.y) * 0.3));
  });
  const drop = () => {
    grab = null;
    aimPull = 0;
  };
  card.addEventListener('pointerup', drop);
  card.addEventListener('pointercancel', drop);

  let from = scrollY;
  addEventListener('scroll', () => {
    const moved = scrollY - from;
    from = scrollY;
    if (grab || scrollY > innerHeight) return;
    speed = clamp(speed + clamp(moved, 60) * 0.006, 1.6);
    wake();
  }, { passive: true });

  if (matchMedia('(pointer: coarse)').matches) followTilt();

  function followTilt() {
    const rad = Math.PI / 180;
    let usual: number | null = null;
    let sensing = false;
    const onTilt = ({ beta, gamma }: DeviceOrientationEvent) => {
      if (beta === null || gamma === null) return;
      sensing = true;
      // Let the drop-in animation finish first, and rest while the hero is off screen.
      if (scrollY > innerHeight || rig.getAnimations().length) return;
      // Gravity along the device's own axes, then turned to match the screen's rotation.
      const x = Math.cos(beta * rad) * Math.sin(gamma * rad);
      const y = -Math.sin(beta * rad);
      const turn = (screen.orientation?.angle ?? 0) * rad;
      const right = x * Math.cos(turn) - y * Math.sin(turn);
      const down = -(x * Math.sin(turn) + y * Math.cos(turn));
      // The floor on `down` keeps the card calm when the phone lies flat.
      const hang = clamp(-Math.atan2(right, Math.max(0.35, down)) * 0.45, TILT_LIMIT);
      rest += (hang - rest) * 0.2;
      // Lean is measured from how the phone is usually held, which drifts to the current pose.
      usual ??= down;
      usual += (down - usual) * 0.01;
      aimLean = clamp((down - usual) * 40, 14);
      if (Math.abs(rest - angle) > 0.006 || Math.abs(aimLean - lean) > 0.3) wake();
    };
    addEventListener('deviceorientation', onTilt);
    const sensor = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & { requestPermission?: () => Promise<PermissionState> })
      | undefined;
    // iOS only shares the sensor after a tap and the visitor's consent.
    // Chrome has the same method but sends readings unasked, so nobody is prompted there.
    card.addEventListener('click', () => {
      if (sensing) return;
      sensor?.requestPermission?.().then((state) => {
        if (state !== 'granted') return;
        removeEventListener('deviceorientation', onTilt);
        addEventListener('deviceorientation', onTilt);
      }).catch(() => {});
    }, { once: true });
  }
}
