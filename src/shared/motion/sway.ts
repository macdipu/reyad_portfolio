// Everything on the page that answers to a tilted phone. Each object is its own spring, so they
// never move in step. Only `rotate` and `translate` are written: GSAP owns `transform`.
import { clamp, onTilt, tilt } from './tilt';

type Write = (style: CSSStyleDeclaration, side: number, lean: number) => void;

/** Swings from its top edge, like the ID card. */
const hang = (deg: number): Write => (style, side) => { style.rotate = `${(side * deg).toFixed(2)}deg`; };
const spin = hang;
const slide = (px: number): Write => (style, side) => { style.translate = `${(-side * px).toFixed(1)}px`; };
/** Turns in depth. Needs perspective on the parent. */
const turn = (deg: number): Write => (style, side, lean) => {
  const x = lean * 0.6;
  const y = -side;
  const size = Math.hypot(x, y);
  style.rotate = size < 0.001 ? 'none' : `${x.toFixed(3)} ${y.toFixed(3)} 0 ${(size * deg).toFixed(2)}deg`;
};

interface Item { style: CSSStyleDeclaration; write: Write; pull: number; drag: number; side: number; speed: number; lean: number }

export function swayPage() {
  const items = new Map<Element, Item>();
  const visible = new Set<Item>();
  let running = false;
  let last = 0;

  const goal = () => clamp(tilt.side * 2, 1);
  const frame = (t: number) => {
    const dt = Math.min(0.032, (t - last) / 1000 || 0.016);
    last = t;
    const side = goal();
    let moving = false;
    visible.forEach((item) => {
      item.speed += ((side - item.side) * item.pull - item.speed * item.drag) * dt;
      item.side += item.speed * dt;
      item.lean += (tilt.lean - item.lean) * Math.min(1, dt * 9);
      if (Math.abs(side - item.side) + Math.abs(item.speed) > 0.006 || Math.abs(tilt.lean - item.lean) > 0.01) moving = true;
      item.write(item.style, item.side, item.lean);
    });
    running = moving;
    if (running) requestAnimationFrame(frame);
  };
  const wake = () => {
    if (running) return;
    const side = goal();
    if (![...visible].some((i) => Math.abs(side - i.side) > 0.015 || Math.abs(tilt.lean - i.lean) > 0.03)) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  };
  const watch = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => visible[isIntersecting ? 'add' : 'delete'](items.get(target)!));
    wake();
  }, { rootMargin: '80px' });

  const add = (selector: string, write: Write, { pull = 24, drag = 2.4, origin = '' } = {}) => {
    document.querySelectorAll<HTMLElement | SVGElement>(selector).forEach((el, i) => {
      if (origin) el.style.transformOrigin = origin;
      // Neighbours differ a little in weight.
      items.set(el, { style: el.style, write, pull: pull * (1 + (i % 4) * 0.22), drag, side: 0, speed: 0, lean: 0 });
      watch.observe(el);
    });
  };

  const top = { origin: '50% 0' };
  add('main :is(h1, h2)', slide(9), { pull: 40, drag: 7 });
  add('main [data-logo-tile]', hang(7), top);
  add('[data-window] svg[data-rosette], [data-seal] svg[data-rosette], [data-honours] > svg', spin(16), { pull: 10, drag: 3 });
  add('[data-job]', hang(1.6), top);
  add('#highlights .own', hang(2), top);
  add('[data-cert] > article', turn(11), { pull: 40, drag: 5 });
  add('[data-crest]', turn(26), { pull: 30, drag: 3.5 });
  // A binder's spine and page are separate boxes, so each pair shares one weight.
  document.querySelectorAll('[data-binder]').forEach((_, i) => {
    add(`[data-binder]:nth-child(${i + 1}) > h3`, slide(10), { pull: 22 + i * 7, drag: 4 });
    add(`[data-binder]:nth-child(${i + 1}) > .page`, slide(10), { pull: 22 + i * 7, drag: 4 });
  });
  add('.contact-link > .shell', slide(12), { pull: 26, drag: 4 });

  onTilt(wake);
}
