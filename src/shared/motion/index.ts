// Loads after the page is readable, so text and links never wait for 3D.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const heroCanvas = document.querySelector<HTMLCanvasElement>('#hero-canvas');
const contactCanvas = document.querySelector<HTMLCanvasElement>('#contact-canvas');
const pauseButton = document.querySelector<HTMLButtonElement>('#pause-motion');

async function start() {
  const motion = still ? null : await import('./reveals');
  motion?.initReveals();

  const { createEntryScene } = await import('./scene');
  const scenes: ReturnType<typeof createEntryScene>[] = [];
  let paused = false;
  const add = (canvas: HTMLCanvasElement | null, centered: boolean) => {
    if (!canvas) return null;
    try {
      const scene = createEntryScene(canvas, { still, centered });
      scene.setPaused(paused);
      scenes.push(scene);
      canvas.classList.remove('opacity-0');
      return scene;
    } catch {
      canvas.remove(); // No WebGL: the page works without it.
      return null;
    }
  };

  const hero = add(heroCanvas, false);
  if (hero && motion) {
    const { gsap } = motion;
    gsap.to(hero.state, { gather: 1, duration: 3, ease: 'power1.inOut' });
    gsap.to(hero.state, {
      ledger: 1, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    });
    pauseButton!.hidden = false;
    pauseButton!.addEventListener('click', () => {
      paused = !paused;
      scenes.forEach((s) => s.setPaused(paused));
      pauseButton!.textContent = paused ? 'Play animation' : 'Pause animation';
    });
  }

  // The second scene is created only when Contact is near.
  if (contactCanvas) {
    const near = new IntersectionObserver(([entry]) => {
      if (!entry!.isIntersecting) return;
      near.disconnect();
      const scene = add(contactCanvas, true);
      if (scene && motion) {
        motion.gsap.to(scene.state, {
          gather: 1, ease: 'none',
          scrollTrigger: { trigger: '#contact', start: 'top 85%', end: 'bottom bottom', scrub: 0.8 },
        });
      }
    }, { rootMargin: '400px' });
    near.observe(contactCanvas);
  }
}

const whenIdle = () =>
  'requestIdleCallback' in window ? requestIdleCallback(() => start(), { timeout: 1500 }) : setTimeout(start, 200);
if (document.readyState === 'complete') whenIdle();
else addEventListener('load', whenIdle, { once: true });

export {};
