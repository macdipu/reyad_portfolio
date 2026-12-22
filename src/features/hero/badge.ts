// The ID card is a damped pendulum: dragging sets its angle, scrolling pushes it.
const LIMIT = 0.75;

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
    speed += (grab ? (aim - angle) * 160 - speed * 20 : -Math.sin(angle) * 24 - speed * 1.5) * dt;
    angle = clamp(angle + speed * dt, LIMIT);
    pullSpeed += ((aimPull - pull) * 200 - pullSpeed * 16) * dt;
    pull += pullSpeed * dt;
    running = !!grab || Math.abs(angle) + Math.abs(speed) > 0.002 || Math.abs(pull) + Math.abs(pullSpeed) > 0.2;
    if (!running) angle = speed = pull = pullSpeed = 0;
    rig.style.transform = running ? `translateY(${pull.toFixed(2)}px) rotate(${angle.toFixed(4)}rad)` : '';
    card.style.transform = running ? `perspective(1100px) rotateY(${clamp(speed * 9, 28).toFixed(2)}deg)` : '';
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
}
