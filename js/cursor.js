/* The cursor: a small drop that stretches while it moves and swells slightly over anything you can click.
   Only for a mouse. Phones and visitors who choose reduced motion keep their normal pointer.
   To go back to the normal arrow, delete the cursor.js line at the bottom of index.html. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const drop = document.createElement('div'), skin = document.createElement('i'), root = document.documentElement;
  drop.className = 'drop'; drop.setAttribute('aria-hidden', 'true'); drop.append(skin); document.body.append(drop);
  let x = 0, y = 0, lx = 0, ly = 0, vx = 0, vy = 0, turn = 0, on = false;

  function tick() {
    vx += (x - lx - vx) * .22; vy += (y - ly - vy) * .22; lx = x; ly = y;
    const speed = Math.hypot(vx, vy), pull = Math.min(speed / 42, .85); if (speed > .4) turn = Math.atan2(vy, vx);
    skin.style.transform = `rotate(${turn.toFixed(3)}rad) scale(${(1 + pull).toFixed(3)}, ${(1 - pull * .42).toFixed(3)})`;
    if (speed > .05) requestAnimationFrame(tick); else on = false;
  }
  function read(el) {
    const state = el && el.closest && el.closest('a, button, .view') ? 'link' : ''; if (drop.dataset.state !== state) drop.dataset.state = state;
  }
  const place = () => { drop.style.transform = `translate(${x}px, ${y}px)`; };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY;
    if (!root.classList.contains('has-drop')) { root.classList.add('has-drop'); lx = x; ly = y; } drop.classList.add('seen'); place(); read(e.target); if (!on) { on = true; requestAnimationFrame(tick); }
  }, { passive: true });
  // The page can move under a cursor that stands still
  addEventListener('scroll', () => { if (drop.classList.contains('seen')) read(document.elementFromPoint(x, y)); }, { passive: true, capture: true });
  addEventListener('pointerdown', () => drop.classList.add('down')); addEventListener('pointerup', () => drop.classList.remove('down')); addEventListener('pointercancel', () => drop.classList.remove('down'));
  root.addEventListener('pointerleave', () => drop.classList.remove('seen'));
  // A site that is open inside this page has its own pointer
  addEventListener('pointerover', e => { if (e.target.tagName === 'IFRAME') drop.classList.remove('seen'); });
  // An open project covers the page, so the cursor moves into it
  const boxes = [...document.querySelectorAll('dialog')], home = () => { const top = boxes.filter(d => d.open).pop() || document.body; if (drop.parentElement !== top) top.append(drop); if (drop.classList.contains('seen')) read(document.elementFromPoint(x, y)); };
  boxes.forEach(d => new MutationObserver(home).observe(d, { attributes: true, attributeFilter: ['open'] }));
})();
