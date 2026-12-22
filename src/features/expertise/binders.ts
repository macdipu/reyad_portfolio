/** One binder open at a time on the shelf; on small screens each opens and closes by itself. */
export function openBinders() {
  const binders = [...document.querySelectorAll<HTMLElement>('[data-binder]')];
  const buttons = binders.map((b) => b.querySelector('button')!);
  const shelf = matchMedia('(min-width: 1024px)');
  const set = (i: number, open: boolean) => {
    binders[i]!.toggleAttribute('data-open', open);
    binders[i]!.toggleAttribute('data-turned', open);
    buttons[i]!.setAttribute('aria-expanded', String(open));
  };
  const only = (i: number) => binders.forEach((b, n) => {
    if (b.hasAttribute('data-open') !== (n === i)) set(n, n === i);
  });
  // A mouse opens a binder by resting on it, and a skill by passing over it.
  const mouse = (e: PointerEvent) => e.pointerType === 'mouse' && shelf.matches;
  let resting = 0;
  buttons.forEach((button, i) => {
    button.addEventListener('pointerenter', (e) => {
      if (mouse(e)) resting = window.setTimeout(() => only(i), 160);
    });
    button.addEventListener('pointerleave', () => clearTimeout(resting));
    button.addEventListener('click', () => {
      if (shelf.matches) only(i);
      else set(i, !binders[i]!.hasAttribute('data-open'));
    });
    button.addEventListener('keydown', (e) => {
      const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!move) return;
      e.preventDefault();
      const next = (i + move + buttons.length) % buttons.length;
      buttons[next]!.focus();
      if (shelf.matches) only(next);
    });
  });
  binders.forEach((binder) => {
    const skills = [...binder.querySelectorAll<HTMLElement>('[data-skill]')];
    const pick = (n: number, on = true) => skills.forEach((skill, k) => {
      skill.toggleAttribute('data-on', on && k === n);
      skill.querySelector('button')!.setAttribute('aria-expanded', String(on && k === n));
    });
    skills.forEach((skill, n) => {
      const button = skill.querySelector('button')!;
      // On small screens a second tap folds the note away. The card on the shelf is never empty.
      button.addEventListener('click', () => pick(n, shelf.matches || !skill.hasAttribute('data-on')));
      // Not pointerenter: that also fires when an opening binder slides under a mouse at rest.
      button.addEventListener('pointermove', (e) => { if (mouse(e) && !skill.hasAttribute('data-on')) pick(n); });
    });
    shelf.addEventListener('change', () => { if (shelf.matches && !skills.some((s) => s.hasAttribute('data-on'))) pick(0); });
  });
  shelf.addEventListener('change', () => {
    if (shelf.matches) only(Math.max(0, binders.findIndex((b) => b.hasAttribute('data-open'))));
  });
}
