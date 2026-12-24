/* The illustration in About: scattered bars that line up while you scroll and then move like music.
   They rise under the cursor. The bars are a link to the song, see index.html. */
(() => {
  const art = document.querySelector('.art'); if (!art) return;
  const bars = [...art.querySelectorAll('.plan rect')], calm = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2, clamp = v => Math.max(0, Math.min(1, v)), ease = v => v * v * v * (v * (v * 6 - 15) + 10);

  /* where every bar ends up is written in index.html; here each one gets a messy place to start from */
  const tasks = bars.map((el, i) => {
    const w = +el.getAttribute('width'), h = +el.getAttribute('height'), a = (i * .381 + Math.random() * .12) * TAU, far = .25 + .75 * ((i * 5) % 11) / 10;
    return { el, tall: h, x: +el.getAttribute('x') + w / 2, y: +el.getAttribute('y') + h / 2, mx: 240 + Math.cos(a) * 104 * far, my: 50 + Math.sin(a) * 40 * far, turn: (i % 2 ? -1 : 1) * (28 + Math.random() * 62), p: Math.random() * TAU, px: 0, py: 0 };
  });

  let seen = false, on = false, sorted = 0, wish = 0, cx = 240, cy = 50, hot = 0, clock = Math.random() * 40, last = 0;
  function draw(soft) {
    hot += (wish - hot) * soft;
    tasks.forEach((t, i) => {
      const k = ease(clamp(sorted * 1.55 - i / (tasks.length - 1) * .55)), loose = k > .9995 ? 0 : 1 - k;
      // every bar follows its own slow beat; the ones near the cursor reach higher
      const beat = .5 + .3 * Math.sin(clock * 2.3 + i * .62) + .2 * Math.sin(clock * 3.7 - i * .95 + t.p), near = hot * Math.exp(-((t.x - cx) ** 2) / 900), live = Math.max(9, t.tall * (.38 + .74 * beat) + near * 26), high = t.tall + (Math.min(74, live) - t.tall) * k;
      if (!calm.matches) { t.el.setAttribute('height', high.toFixed(2)); t.el.setAttribute('y', (t.y - high / 2).toFixed(2)); }
      let x = t.mx + (t.x - t.mx) * k + Math.sin(clock * .7 + t.p) * 5 * loose, y = t.my + (t.y - t.my) * k + Math.cos(clock * .6 + t.p) * 5 * loose;
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, away = wish * Math.exp(-d * d / 3000) * 14 * loose; t.px += (dx / d * away - t.px) * soft; t.py += (dy / d * away - t.py) * soft;
      if (!loose) { t.px = t.py = 0; return t.el.removeAttribute('transform'); }
      t.el.setAttribute('transform', `translate(${(x + t.px - t.x).toFixed(2)} ${(y + t.py - t.y).toFixed(2)}) rotate(${(t.turn * loose).toFixed(2)} ${t.x} ${t.y})`);
    });
  }
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0), r = art.getBoundingClientRect(), h = innerHeight; last = now; clock += dt;
    const soft = 1 - Math.exp(-dt * 7), slow = 1 - Math.exp(-dt * 4.5); sorted += (clamp((h * .98 - r.top) / (h * (innerWidth > 760 ? .32 : .44))) - sorted) * slow; draw(soft);
    if (seen && !document.hidden && !document.querySelector('.detail[open]')) requestAnimationFrame(tick); else on = false;
  }
  if (calm.matches) { sorted = 1; return draw(1); }
  const go = () => { if (seen && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } }, plan = art.querySelector('.plan');
  art.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const m = plan.getScreenCTM(); if (!m) return; cx = (e.clientX - m.e) / m.a; cy = (e.clientY - m.f) / m.d; wish = 1; }, { passive: true });
  art.addEventListener('pointerleave', () => { wish = 0; });
  draw(1); new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; go(); }, { rootMargin: '80px' }).observe(art);
  document.addEventListener('visibilitychange', go); const box = document.querySelector('.detail'); if (box) box.addEventListener('close', go);
})();
