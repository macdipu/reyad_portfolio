import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

const all = (selector: string, root: ParentNode = document) =>
  [...root.querySelectorAll<HTMLElement>(selector)];

/** Wraps each word in a span so it can move alone. Text and spacing are unchanged. */
function splitWords(el: HTMLElement) {
  const words = el.textContent!.trim().split(/\s+/);
  el.replaceChildren(
    ...words.flatMap((word, i) => {
      const span = document.createElement('span');
      span.className = 'inline-block';
      span.textContent = word;
      return i ? [' ', span] : [span];
    }),
  );
  return [...el.children];
}

export function initReveals() {
  // Content already on screen stays put, so nothing blinks out after load.
  const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.9;
  const enter = (trigger: Element, start = 'top 82%') => ({ trigger, start, once: true });

  gsap.to('[data-progress]', {
    scaleX: 1, ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
  });

  all('main h2[data-title]').filter(below).forEach((h) => {
    gsap.from(splitWords(h), {
      yPercent: 110, rotationX: -95, opacity: 0, transformPerspective: 600, transformOrigin: '50% 100%',
      duration: 1, stagger: 0.12, ease: 'back.out(1.6)', scrollTrigger: enter(h, 'top 88%'),
    });
  });

  all('[data-fill]').filter(below).forEach((p) => {
    gsap.from(splitWords(p), {
      opacity: 0.62, y: 14, rotationX: -50, transformPerspective: 500, stagger: 0.05, ease: 'none',
      scrollTrigger: { trigger: p, start: 'top 88%', end: 'top 42%', scrub: 0.5 },
    });
  });

  all('[data-rise]').filter(below).forEach((el) => {
    gsap.from(el, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: enter(el, 'top 90%') });
  });

  all('[data-row]').filter(below).forEach((row) => {
    gsap.timeline({ scrollTrigger: enter(row) })
      .from(row, { rotationX: -55, y: 70, opacity: 0, transformPerspective: 900, transformOrigin: '50% 0%', duration: 0.9, ease: 'power3.out' })
      .from(all('li', row), { x: 36, opacity: 0, duration: 0.5, stagger: 0.04, ease: 'power2.out' }, 0.25);
  });

  const line = document.querySelector('[data-line]');
  if (line) {
    gsap.from(line, {
      scaleY: 0, transformOrigin: '50% 0%', ease: 'none',
      scrollTrigger: { trigger: line, start: 'top 65%', end: 'bottom 65%', scrub: 0.4 },
    });
  }
  all('[data-job]').filter(below).forEach((job) => {
    gsap.timeline({ scrollTrigger: enter(job, 'top 75%') })
      .from(all('[data-dot]', job), { scale: 0, duration: 0.6, ease: 'back.out(3)' })
      .from(all('[data-when]', job), { x: -50, opacity: 0, duration: 0.7, ease: 'power3.out' }, 0.05)
      .from(all('[data-role]', job), { x: 90, rotationY: 28, opacity: 0, transformPerspective: 1000, transformOrigin: '0% 50%', duration: 0.95, ease: 'power3.out' }, 0.05);
  });

  all('[data-deck]').filter(below).forEach((deck) => {
    gsap.from(deck.children, {
      z: -700, rotationY: (i) => (i % 2 ? 50 : -50), y: 120, opacity: 0,
      duration: 1.2, stagger: 0.14, ease: 'power3.out', scrollTrigger: enter(deck),
    });
  });

  all('[data-papers]').filter(below).forEach((papers) => {
    gsap.timeline({ scrollTrigger: enter(papers, 'top 85%') })
      .from(papers.children, { rotationY: -180, z: -200, opacity: 0, transformPerspective: 600, duration: 0.8, stagger: 0.055, ease: 'back.out(1.5)' })
      .from(all('.tick-path', papers), { strokeDashoffset: 1, duration: 0.35, stagger: 0.055, ease: 'power2.out' }, 0.45);
  });

  if (matchMedia('(hover: hover)').matches) all('[data-tilt]').forEach(tilt);
}

function tilt(card: HTMLElement) {
  const inner = card.firstElementChild as HTMLElement;
  gsap.set(inner, { transformPerspective: 900 });
  const rx = gsap.quickTo(inner, 'rotationX', { duration: 0.5, ease: 'power3' });
  const ry = gsap.quickTo(inner, 'rotationY', { duration: 0.5, ease: 'power3' });
  card.addEventListener('pointermove', (e) => {
    const b = card.getBoundingClientRect();
    ry(((e.clientX - b.left) / b.width - 0.5) * 16);
    rx((0.5 - (e.clientY - b.top) / b.height) * 16);
  });
  card.addEventListener('pointerleave', () => { rx(0); ry(0); });
}
