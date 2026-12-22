// Each section has its own motion. The hero entrance is plain CSS, so it never waits for this file.
import { hangBadge } from '../../features/hero/badge';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function scenes() {
  const near = (id: string, options: IntersectionObserverInit, load: (canvas: HTMLCanvasElement) => Promise<void>) => {
    const canvas = document.querySelector<HTMLCanvasElement>(id);
    if (!canvas) return;
    const watch = new IntersectionObserver(async ([entry]) => {
      if (!entry!.isIntersecting) return;
      watch.disconnect();
      try {
        await load(canvas);
      } catch {
        canvas.remove(); // No WebGL: the text beside it carries the same facts.
      }
    }, options);
    watch.observe(canvas);
  };
  await document.fonts.ready;
  near('#career-canvas', { rootMargin: '600px' }, async (c) => (await import('../../features/experience/career')).createCareer(c, still));
  near('#ca-canvas', { rootMargin: '600px' }, async (c) => (await import('../../features/credentials/papers')).createPapers(c, still));
}

async function motion() {
  const [{ default: gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
    import('gsap'), import('gsap/ScrollTrigger'), import('gsap/SplitText'),
  ]);
  gsap.registerPlugin(ScrollTrigger, SplitText);
  await document.fonts.ready;
  const one = (s: string) => document.querySelector<HTMLElement>(s)!;
  const all = (s: string, root: ParentNode = document) => [...root.querySelectorAll<HTMLElement>(s)];
  // Anything already on screen is left alone, so nothing blinks out after load.
  const below = (el: Element) => el.getBoundingClientRect().top > innerHeight * 0.92;
  const mm = gsap.matchMedia();

  gsap.to('[data-progress]', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  // Hero: the ID card is reeled back up while the profile slides over the page.
  hangBadge(one('[data-badge]'));
  mm.add('(min-width: 1024px) and (min-height: 700px)', () => {
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { start: 0, end: () => innerHeight * 0.9, scrub: true } })
      .to('[data-badge-lift]', { yPercent: -75, ease: 'power1.in' }, 0)
      .to('[data-hero-text]', { y: -70 }, 0);
  });

  // Profile: ink fills the statement, the engraving moves behind the figure, lines are set one by one.
  all('[data-fill]').filter(below).forEach((p) => {
    const { words } = SplitText.create(p, { type: 'words', aria: 'none' });
    gsap.from(words, { opacity: 0.6, yPercent: 18, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: p, start: 'top 86%', end: 'top 45%', scrub: 0.4 } });
  });
  gsap.fromTo('[data-window] svg[data-rosette]', { rotation: -40, scale: 1.25 }, { rotation: 50, scale: 1, ease: 'none', scrollTrigger: { trigger: '[data-window]', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  all('[data-lines]').filter(below).forEach((p) => {
    SplitText.create(p, {
      type: 'lines', mask: 'lines', aria: 'none', autoSplit: true,
      onSplit: (s) => gsap.from(s.lines, { yPercent: 105, duration: 0.8, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 88%', once: true } }),
    });
  });

  // Expertise: a ledger pulled sideways.
  mm.add('(min-width: 1024px) and (min-height: 620px)', () => {
    const view = one('[data-track-view]');
    const track = one('[data-track]');
    view.style.overflow = 'visible';
    view.scrollLeft = 0;
    view.removeAttribute('tabindex');
    const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
    const slide = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '[data-ledger]', start: 'center center+=28', end: () => `+=${distance()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true },
    });
    slide.to(track, { x: () => -distance() }, 0).fromTo('[data-track-bar]', { scaleX: 0 }, { scaleX: 1 }, 0);
    ([...track.children] as HTMLElement[]).forEach((panel, i) => {
      if (i > 1) gsap.from(all('[data-skill]', panel), { x: 70, stagger: 0.06, ease: 'power2.out', scrollTrigger: { trigger: panel, containerAnimation: slide, start: 'left 98%', end: 'left 55%', scrub: true } });
    });
    return () => {
      view.style.overflow = '';
      view.setAttribute('tabindex', '0');
    };
  });

  // Experience: each card opens from a different edge, then its points are ruled in.
  const edges = ['inset(0 100% 0 0)', 'inset(100% 0 0 0)', 'inset(0 0 100% 0)', 'inset(0 0 0 100%)'];
  all('[data-job]').filter(below).forEach((job, i) => {
    gsap.timeline({ scrollTrigger: { trigger: job, start: 'top 82%', once: true } })
      .fromTo(job, { clipPath: edges[i % 4] }, { clipPath: 'inset(0 0 0 0)', duration: 0.9, ease: 'power3.inOut' })
      .from(all('[data-point]', job), { x: i % 2 ? 28 : -28, duration: 0.55, stagger: 0.07, ease: 'power2.out' }, 0.45);
  });

  // Institution logos flip over like tokens.
  all('[data-logo-tile]').filter(below).forEach((tile) => {
    gsap.from(tile, { rotationY: -180, transformPerspective: 500, duration: 0.9, delay: 0.35, ease: 'back.out(1.4)', scrollTrigger: { trigger: tile, start: 'top 85%', once: true } });
  });

  // INTAXBD: a white seal is stamped on the page and grows into the section.
  const seal = one('[data-seal]');
  if (below(seal)) {
    gsap.fromTo(seal, { clipPath: 'circle(7rem at 50% 9rem)' }, {
      clipPath: () => `circle(${Math.hypot(seal.offsetWidth / 2, seal.offsetHeight)}px at 50% 9rem)`,
      ease: 'power2.in', onComplete: () => { seal.style.clipPath = ''; },
      scrollTrigger: { trigger: seal, start: 'top 72%', end: 'top 8%', scrub: 0.4, invalidateOnRefresh: true },
    });
    // The logo is drawn along the slope of its own arrow.
    gsap.fromTo('[data-logo]', { clipPath: 'polygon(0% 0%, 0% 0%, -40% 100%, -40% 100%)' }, { clipPath: 'polygon(0% 0%, 140% 0%, 100% 100%, -40% 100%)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: seal, start: 'top 45%', once: true } });
  }
  gsap.to('[data-seal] [data-ring="a"]', { rotation: 120, svgOrigin: '0 0', ease: 'none', scrollTrigger: { trigger: seal, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
  gsap.to('[data-seal] [data-ring="b"]', { rotation: -160, svgOrigin: '0 0', ease: 'none', scrollTrigger: { trigger: seal, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
  mm.add({ wide: '(min-width: 1024px)', narrow: '(max-width: 1023px)' }, (context) => {
    const wide = context.conditions!.wide;
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '[data-steps]', start: 'top 85%', end: wide ? 'top 45%' : 'bottom 60%', scrub: 0.4 } })
      .fromTo('[data-steps-line]', wide ? { scaleX: 0 } : { scaleY: 0 }, { scaleX: 1, scaleY: 1, duration: 1 }, 0)
      .from('[data-step-dot]', { scale: 0, duration: 0.12, stagger: 0.165, ease: 'back.out(3)' }, 0);
  });

  // Highlights: cards pile up and tip back; figures count, diagrams build.
  const cards = all('[data-card]');
  mm.add('(min-width: 768px) and (min-height: 561px)', () => cards.slice(0, -1).forEach((card, i) => {
    gsap.to(card.firstElementChild, { scale: 0.94, rotationX: -5, ease: 'none', scrollTrigger: { trigger: cards[i + 1]!, start: 'top 85%', end: 'top 20%', scrub: true } });
  }));
  all('[data-draw]').filter(below).forEach((svg) => {
    const kind = svg.dataset.draw;
    const trigger = { trigger: svg, start: 'top 85%', once: true };
    if (kind === 'risk') gsap.from(svg.children, { scale: 0, transformOrigin: '50% 50%', duration: 0.45, stagger: { each: 0.035, grid: [5, 5], from: 20 }, ease: 'back.out(1.7)', scrollTrigger: trigger });
    if (kind === 'chain') {
      gsap.timeline({ scrollTrigger: trigger })
        .fromTo(all('[data-stroke]', svg), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power1.inOut' })
        .from(all('circle', svg), { scale: 0, transformOrigin: '50% 50%', duration: 0.4, stagger: 0.3, ease: 'back.out(2)' }, 0);
    }
  });
  all('[data-count]').filter(below).forEach((el) => {
    const end = Number(el.dataset.count);
    const now = { v: 0 };
    gsap.to(now, {
      v: end, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: () => { el.textContent = `${Math.round(now.v)}${el.dataset.suffix}`; },
    });
  });

  // CA journey: the line climbs and each year rolls into place.
  gsap.fromTo('[data-climb-line]', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-climb]', start: 'top 70%', end: 'bottom 75%', scrub: 0.4 } });
  all('[data-year]').filter(below).forEach((year) => {
    const { chars } = SplitText.create(year, { type: 'chars', mask: 'chars', aria: 'none' });
    gsap.from(chars, { yPercent: 100, duration: 0.7, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: year, start: 'top 84%', once: true } });
  });
  all('[data-files]').filter(below).forEach((list) => {
    gsap.from(list.children, { rotationX: -80, transformOrigin: '50% 0', transformPerspective: 700, duration: 0.7, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: list, start: 'top 86%', once: true } });
  });

  // Contact: the last page swings up flat, the words settle and the rows are ruled.
  const close = one('[data-close]');
  if (below(close)) {
    gsap.fromTo(close, { clipPath: 'polygon(0% 45%, 100% 0%, 100% 100%, 0% 100%)' }, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', ease: 'none', scrollTrigger: { trigger: close, start: 'top bottom', end: 'top 25%', scrub: 0.3 } });
    const { words } = SplitText.create('[data-closing]', { type: 'words' });
    gsap.from(words, { yPercent: 45, rotation: (i) => (i ? 5 : -5), duration: 1.1, stagger: 0.12, ease: 'elastic.out(1, 0.6)', scrollTrigger: { trigger: close, start: 'top 55%', once: true } });
    all('[data-contact-row]').forEach((row, i) => {
      gsap.timeline({ scrollTrigger: { trigger: row, start: 'top bottom', once: true }, delay: i * 0.1 })
        .from(all('[data-contact-rule]', row), { scaleX: 0, duration: 0.9, ease: 'power3.inOut' })
        .from(all('.contact-value', row), { x: 60, duration: 0.8, ease: 'power3.out', clearProps: 'transform' }, 0.1);
    });
  }

  if (matchMedia('(hover: hover)').matches) {
    all('[data-magnetic]').forEach((button) => {
      const x = gsap.quickTo(button, 'x', { duration: 0.4, ease: 'power3' });
      const y = gsap.quickTo(button, 'y', { duration: 0.4, ease: 'power3' });
      button.addEventListener('pointermove', (e) => {
        const b = button.getBoundingClientRect();
        x((e.clientX - b.left - b.width / 2) * 0.25);
        y((e.clientY - b.top - b.height / 2) * 0.35);
      });
      button.addEventListener('pointerleave', () => { x(0); y(0); });
    });
  }
}

const start = () => {
  scenes();
  if (!still) motion();
};
const whenIdle = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 200));
if (document.readyState === 'complete') whenIdle();
else addEventListener('load', whenIdle, { once: true });

export {};
