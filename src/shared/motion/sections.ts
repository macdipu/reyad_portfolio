// Each section has its own motion. The hero entrance is plain CSS, so it never waits for this file.
import { hangBadge } from '../../features/hero/badge';
import { swayPage } from './sway';
import { startTilt } from './tilt';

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
  const one = (s: string, root: ParentNode = document) => root.querySelector<HTMLElement>(s)!;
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

  // Expertise: the binders are set down on the shelf one after another.
  const shelf = one('[data-shelf]');
  if (below(shelf)) {
    gsap.from('[data-binder]', { y: 130, rotation: (i) => (i % 2 ? 5 : -5), opacity: 0, transformOrigin: '50% 100%', duration: 0.9, stagger: 0.1, ease: 'back.out(1.3)', clearProps: 'transform,opacity', scrollTrigger: { trigger: shelf, start: 'top 82%', once: true } });
  }
  // Opening a binder on a small screen moves everything under it.
  const refresh = gsap.delayedCall(0.25, () => ScrollTrigger.refresh()).pause();
  new ResizeObserver(() => refresh.restart(true)).observe(shelf);

  // Experience: each card unrolls downwards while its points slide up into place.
  all('[data-job]').filter(below).forEach((job) => {
    gsap.timeline({ scrollTrigger: { trigger: job, start: 'top 88%', once: true } })
      .fromTo(job, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.75, ease: 'power3.out', clearProps: 'clipPath' })
      .from(all('[data-point]', job), { y: 22, opacity: 0, duration: 0.45, stagger: 0.05, ease: 'power2.out' }, 0.15);
  });

  // Institution logos swing open from edge-on, so they are never seen mirrored.
  // The hero strip has its own entrance.
  all('main section:not(#hero, #expertise) [data-logo-tile]').filter((tile) => below(tile) && !tile.closest('[data-crest], [data-cert]')).forEach((tile) => {
    gsap.from(tile, { rotationY: -90, transformPerspective: 500, duration: 0.9, delay: 0.35, ease: 'back.out(1.4)', scrollTrigger: { trigger: tile, start: 'top 85%', once: true } });
  });

  // INTAXBD: white bars rise like a growth chart, tallest on the right, and join into the page.
  const seal = one('[data-seal]');
  if (below(seal)) {
    const rise = { p: 0 };
    const ease = gsap.parseEase('power2.out');
    const draw = () => {
      if (rise.p >= 1) { seal.style.clipPath = ''; return; }
      const bars = innerWidth < 768 ? 4 : 7;
      const points = Array.from({ length: bars }, (_, i) => {
        const late = ((bars - 1 - i) / (bars - 1)) * 0.45;
        const top = innerHeight * 0.8 * (1 - ease(gsap.utils.clamp(0, 1, (rise.p - late) / 0.55)));
        return `${(i / bars) * 100}% ${top}px, ${((i + 1) / bars) * 100}% ${top}px`;
      });
      seal.style.clipPath = `polygon(0% 100%, ${points.join(', ')}, 100% 100%)`;
    };
    draw();
    gsap.to(rise, { p: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: seal, start: 'top 95%', end: 'top 12%', scrub: 0.4 } });
    // The logo is drawn along the slope of its own arrow.
    gsap.fromTo('[data-logo]', { clipPath: 'polygon(0% 0%, 0% 0%, -40% 100%, -40% 100%)' }, { clipPath: 'polygon(0% 0%, 140% 0%, 100% 100%, -40% 100%)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: seal, start: 'top 22%', once: true } });
  }
  gsap.to('[data-seal] [data-ring="a"]', { rotation: 120, svgOrigin: '0 0', ease: 'none', scrollTrigger: { trigger: seal, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
  gsap.to('[data-seal] [data-ring="b"]', { rotation: -160, svgOrigin: '0 0', ease: 'none', scrollTrigger: { trigger: seal, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
  mm.add({ wide: '(min-width: 1024px)', narrow: '(max-width: 1023px)' }, (context) => {
    const wide = context.conditions!.wide;
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '[data-steps]', start: 'top 85%', end: wide ? 'top 45%' : 'bottom 60%', scrub: 0.4 } })
      .fromTo('[data-steps-line]', wide ? { scaleX: 0 } : { scaleY: 0 }, { scaleX: 1, scaleY: 1, duration: 1 }, 0)
      .from('[data-step-dot]', { scale: 0, duration: 0.12, stagger: 0.165, ease: 'back.out(3)' }, 0);
  });

  // Highlights: every drawing builds itself. On the pad it plays each time its sheet is turned to.
  const build = (svg: Element) => {
    const kind = (svg as SVGElement).dataset.draw;
    const strokes = all('[data-stroke]', svg);
    const centre = '50% 50%';
    const t = gsap.timeline({ paused: true });
    const line = (vars: gsap.TweenVars, at = 0) => t.fromTo(strokes, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ...vars }, at);
    const dots = (stagger: number, at = 0) => t.from(all('circle', svg), { scale: 0, transformOrigin: centre, duration: 0.4, stagger, ease: 'back.out(2)' }, at);
    if (kind === 'risk') t.from(svg.children, { scale: 0, transformOrigin: centre, duration: 0.45, stagger: { each: 0.035, grid: [5, 5], from: 20 }, ease: 'back.out(1.7)' });
    if (kind === 'checks') line({ duration: 0.4, stagger: 0.22, ease: 'power2.out' });
    if (kind === 'forms') t.from(svg.children, { y: 60, rotation: (i) => (i - 1) * 14, opacity: 0, transformOrigin: '50% 100%', duration: 0.8, stagger: 0.14, ease: 'back.out(1.5)' });
    if (kind === 'match') {
      t.from(all('[data-bar]', svg), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.45, stagger: 0.07, ease: 'power2.out' });
      line({ duration: 0.4, stagger: 0.16, ease: 'power1.inOut' }, 0.45);
      t.from(all('[data-tick]', svg), { scale: 0, transformOrigin: centre, duration: 0.4, stagger: 0.16, ease: 'back.out(2.4)' }, 0.65);
    }
    const stamp = (at: number) => t.from(all('[data-tick]', svg), { scale: 0, transformOrigin: centre, duration: 0.4, ease: 'back.out(2.4)' }, at);
    if (kind === 'quotes') {
      t.from(all('[data-sheet-in]', svg), { y: 40, opacity: 0, duration: 0.6, stagger: 0.12, ease: 'power3.out' });
      stamp(0.8);
    }
    if (kind === 'budget') t.from(all('[data-bar]', svg), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.5, stagger: 0.08, ease: 'power2.out' });
    if (kind === 'cause') { line({ duration: 0.5, stagger: 0.14, ease: 'power1.inOut' }); stamp(0.95); }
    if (kind === 'report') { dots(0.2); line({ duration: 0.5, stagger: 0.2, ease: 'power2.out' }, 0.15); }
    if (kind === 'loop') {
      dots(0.3);
      t.from(all('text', svg), { opacity: 0, duration: 0.3, stagger: 0.3 }, 0.1);
      line({ duration: 0.3, stagger: 0.3, ease: 'none' }, 0.2);
    }
    if (kind === 'network') { line({ duration: 0.5, stagger: 0.07, ease: 'power1.inOut' }); dots(0.07); }
    if (kind === 'chain') { line({ duration: 1.2, ease: 'power1.inOut' }); dots(0.3); }
    if (kind === 'people') t.fromTo(all('[data-crowd]', svg), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'steps(25)' });
    // Run to the end and back once, so that every part waits in its starting state.
    return t.progress(1).progress(0);
  };
  const pad = one('[data-pad]');
  const notes = all('[data-note]');
  mm.add('(min-width: 1024px) and (min-height: 560px)', () => {
    const sheets = all('[data-sheet]', pad);
    const plays = sheets.map((sheet) => build(sheet.querySelector('svg')!));
    const turns = all('[data-turn]', pad) as HTMLButtonElement[];
    const page = one('[data-page]');
    let active = -1;
    const show = (n: number) => {
      if (n === active) return;
      active = n;
      sheets.forEach((sheet, i) => sheet.toggleAttribute('data-turned', i < n));
      notes.forEach((note, i) => note.toggleAttribute('data-active', i === n));
      plays.forEach((play, i) => { if (i !== n && play.isActive()) play.progress(1); });
      gsap.delayedCall(0.3, () => { if (active === n) plays[n]!.restart(); });
      page.textContent = String(n + 1);
      turns[0]!.disabled = n === 0;
      turns[1]!.disabled = n === notes.length - 1;
    };
    const go = (n: number) => {
      const note = notes[gsap.utils.clamp(0, notes.length - 1, n)]!.getBoundingClientRect();
      scrollTo({ top: scrollY + note.top + note.height / 2 - (innerHeight + 56) / 2, behavior: 'smooth' });
    };
    show(0);
    notes.forEach((note, i) => ScrollTrigger.create({ trigger: note, start: 'top center+=28', end: 'bottom center+=28', onToggle: (self) => { if (self.isActive) show(i); } }));
    // The first drawing waits until the pad is in view.
    ScrollTrigger.create({ trigger: pad, start: 'top 45%', once: true, onEnter: () => { if (active === 0) plays[0]!.restart(); } });
    const stop = new AbortController();
    turns.forEach((b) => b.addEventListener('click', () => go(active + Number(b.dataset.turn)), { signal: stop.signal }));
    one('[data-sheets]').addEventListener('click', () => go(active + 1), { signal: stop.signal });
    return () => stop.abort();
  });
  mm.add('(max-width: 1023px), (max-height: 559px)', () => {
    all('.own [data-draw]').filter(below).forEach((svg) => {
      const play = build(svg);
      ScrollTrigger.create({ trigger: svg, start: 'top 80%', once: true, onEnter: () => play.play() });
    });
  });
  all('[data-count]').filter(below).forEach((el) => {
    const end = Number(el.dataset.count);
    const now = { v: 0 };
    gsap.to(now, {
      v: end, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: () => { el.textContent = `${Math.round(now.v).toLocaleString('en')}${el.dataset.suffix}`; },
    });
  });

  // CA journey: the line climbs and each year rolls into place.
  gsap.fromTo('[data-climb-line]', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-climb]', start: 'top 70%', end: 'bottom 75%', scrub: 0.4 } });
  all('[data-year]').filter(below).forEach((year) => {
    const { chars } = SplitText.create(year, { type: 'chars', mask: 'chars', aria: 'none' });
    gsap.from(chars, { yPercent: 100, duration: 0.7, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: year, start: 'top 84%', once: true } });
  });
  // Certificates are laid on the desk, then each one is sealed.
  all('[data-cert]').filter(below).forEach((cert, i) => {
    gsap.timeline({ delay: (i % 3) * 0.12, scrollTrigger: { trigger: cert, start: 'top 86%', once: true } })
      .from(cert, { y: 90, rotation: i % 2 ? 4 : -4, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity' })
      .from(one('[data-seal-mark]', cert), { scale: 2.4, rotation: -50, opacity: 0, duration: 0.45, ease: 'power3.in' }, 0.55)
      .fromTo(cert.firstElementChild, { y: 0 }, { y: 3, duration: 0.07, repeat: 1, yoyo: true }, 1);
  });
  // Crests turn into view on their shelf, then light runs across the gold.
  const honours = one('[data-honours]');
  const shine = (crest: Element) => gsap.fromTo(crest.querySelector('[data-shine]'), { x: 0 }, { x: 340, duration: 1.1, ease: 'power2.inOut', overwrite: true });
  if (below(honours)) {
    gsap.timeline({ scrollTrigger: { trigger: honours, start: 'top 75%', once: true } })
      .from('[data-honour-line]', { scaleX: 0, duration: 0.5, stagger: 0.15, ease: 'power2.inOut' })
      .from('[data-crest]', { rotationY: -110, y: 24, opacity: 0, duration: 1.3, stagger: 0.18, ease: 'back.out(1.3)' }, 0.25)
      .add(() => all('[data-crest]').forEach((crest, i) => gsap.delayedCall(i * 0.18, shine, [crest])), 1.1)
      .from('[data-honour] > p', { y: 22, opacity: 0, duration: 0.6, stagger: 0.09, ease: 'power2.out' }, 0.8);
    gsap.fromTo(honours.querySelector('svg'), { rotation: -30 }, { rotation: 40, ease: 'none', scrollTrigger: { trigger: honours, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  }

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
    all('[data-crest]').forEach((crest) => {
      const turn = gsap.quickTo(crest, 'rotationY', { duration: 0.6, ease: 'power3' });
      const stand = crest.parentElement!;
      stand.addEventListener('pointerenter', () => shine(crest));
      stand.addEventListener('pointermove', (e) => {
        const b = stand.getBoundingClientRect();
        turn(((e.clientX - b.left) / b.width - 0.5) * 50);
      });
      stand.addEventListener('pointerleave', () => turn(0));
    });
    all('[data-tilt]').forEach((sheet) => {
      const x = gsap.quickTo(sheet, 'rotationY', { duration: 0.5, ease: 'power3' });
      const y = gsap.quickTo(sheet, 'rotationX', { duration: 0.5, ease: 'power3' });
      sheet.addEventListener('pointermove', (e) => {
        const b = sheet.parentElement!.getBoundingClientRect();
        x(((e.clientX - b.left) / b.width - 0.5) * 9);
        y(((e.clientY - b.top) / b.height - 0.5) * -9);
      });
      sheet.addEventListener('pointerleave', () => { x(0); y(0); });
    });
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

  // Last, so that GSAP has read every starting position before anything sways.
  swayPage();
  startTilt(one('[data-badge-card]'));
}

const start = () => {
  scenes();
  if (!still) motion();
};
const whenIdle = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 200));
if (document.readyState === 'complete') whenIdle();
else addEventListener('load', whenIdle, { once: true });

export {};
