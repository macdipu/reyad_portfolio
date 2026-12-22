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
  buttons.forEach((button, i) => {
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
  shelf.addEventListener('change', () => {
    if (shelf.matches) only(Math.max(0, binders.findIndex((b) => b.hasAttribute('data-open'))));
  });
}
