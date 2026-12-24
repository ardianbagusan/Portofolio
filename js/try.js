/* "Open and try": the page inside each window scrolls along with you, and a click opens the real site right here.
   Every project is one <article class="app"> in index.html. On a phone, or without this script, the link simply opens the site in a new tab. */
(() => {
  const root = document.querySelector('.made'), box = document.querySelector('.try'); if (!root || !box) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = v => Math.max(0, Math.min(1, v));

  /* ---------- the windows ---------- */
  const apps = [...root.querySelectorAll('.screen')].map(el => ({ el, glass: el.querySelector('.glass'), page: el.querySelector('.glass img'), phone: el.querySelector('.phone'), grow: 0, roll: 0 })); let seen = false, on = false, last = 0;
  function tick(now) {
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)), soft = 1 - Math.exp(-dt * 8), h = innerHeight; last = now;
    apps.map(a => a.el.getBoundingClientRect()).forEach((r, i) => {
      const a = apps[i]; if (r.bottom < -200 || r.top > h + 200) return;
      a.grow += (clamp((h - r.top) / (h * .62)) - a.grow) * soft; a.roll += (clamp((h * .34 - r.top) / (h * .62)) - a.roll) * soft;
      a.glass.style.transform = `scale(${(.9 + .1 * a.grow).toFixed(4)})`; a.page.style.transform = `translate3d(0,${(-(a.page.offsetHeight - r.height) * a.roll).toFixed(1)}px,0)`; if (a.phone) a.phone.style.transform = `translate3d(0,${((1 - a.grow) * 90 - a.roll * 26).toFixed(1)}px,0)`;
    });
    if (seen && !document.hidden && !document.querySelector('dialog[open]')) requestAnimationFrame(tick); else on = false;
  }
  const go = () => { if (seen && !on && !calm.matches) { on = true; last = performance.now(); requestAnimationFrame(tick); } };
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; go(); }, { rootMargin: '100px' }).observe(root);
  // the pictures are made ready before the section arrives, so nothing has to load while you scroll
  const near = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; near.disconnect(); root.querySelectorAll('img').forEach(im => { im.loading = 'eager'; im.decode().catch(() => {}); }); }, { rootMargin: '1800px' }); near.observe(root);
  document.addEventListener('visibilitychange', go); document.querySelectorAll('dialog').forEach(d => d.addEventListener('close', go));

  /* ---------- the real site, inside this page ----------
     The window grows from its own place to the whole screen. Only position and scale change, which the graphics chip does by itself,
     and the real site is loaded after that, so nothing heavy happens while it moves. */
  const room = box.querySelector('.try-room'), bar = box.querySelector('.try-bar'), name = box.querySelector('.try-name'), out = box.querySelector('.try-out'); let from = null, back = null, state = 'shut', steps = 0, land = null, leaving = false; // leaving: a quick second click on Close must not go back twice
  const picture = () => { const im = from.querySelector('.glass img').cloneNode(); im.removeAttribute('style'); im.loading = 'eager'; return im; };
  const pace = t => 1 - Math.pow(1 - t * t * (3 - 2 * t), 1.7); // starts softly, arrives even more softly

  function fly(home, done) {
    const r = from.querySelector('.glass').getBoundingClientRect(), roll = from.querySelector('.glass img').getBoundingClientRect().top - r.top, T = room.getBoundingClientRect(), f = document.createElement('div'), im = picture(), outer = [], inner = [], ms = home ? 620 : 720;
    if (calm.matches || r.bottom < 40 || r.top > innerHeight - 40) return done();
    f.className = 'try-fly'; Object.assign(f.style, { left: T.left + 'px', top: T.top + 'px', width: T.width + 'px', height: T.height + 'px' }); f.append(im); box.append(f); box.classList.add('flying');
    // the frame changes shape on its way; the picture inside is corrected at every step, so it never looks stretched
    for (let i = 0; i <= 48; i++) { const p = pace(i / 48), k = home ? 1 - p : p, q = 1 - k, sx = r.width / T.width * q + k, sy = r.height / T.height * q + k; outer.push({ transform: `translate3d(${((r.left - T.left) * q).toFixed(3)}px,${((r.top - T.top) * q).toFixed(3)}px,0) scale(${sx.toFixed(5)},${sy.toFixed(5)})` }); inner.push({ transform: `translate3d(0,${(roll * q / sy).toFixed(3)}px,0) scale(1,${(sx / sy).toFixed(5)})` }); }
    const how = { duration: ms, fill: 'both' }, runs = [f.animate(outer, how), im.animate(inner, how), bar.animate([{ transform: 'translate3d(0,-100%,0)' }, { transform: 'none' }], { duration: 420, delay: home ? 0 : 260, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both', direction: home ? 'reverse' : 'normal' })], phone = from.querySelector('.phone');
    if (phone) { const b = phone.getBoundingClientRect(), c = phone.cloneNode(); c.removeAttribute('loading'); Object.assign(c.style, { left: b.left + 'px', top: b.top + 'px', right: 'auto', bottom: 'auto', width: b.width + 'px', transform: 'none' }); box.append(c); runs.push(c.animate([{ opacity: home ? 0 : 1 }, { opacity: home ? 1 : 0 }], { duration: 240, delay: home ? ms - 240 : 0, fill: 'both' })); runs[0].extra = c; }
    land = () => { land = null; done(); box.classList.remove('flying'); if (runs[0].extra) runs[0].extra.remove(); const tidy = () => { f.remove(); runs.forEach(x => x.cancel()); }; home ? tidy() : requestAnimationFrame(() => requestAnimationFrame(tidy)); };
    const mine = land; runs[0].finished.then(() => { if (land === mine) mine(); }, () => {});
  }

  const lock = on => { document.documentElement.style.overflow = on ? 'hidden' : ''; }; // one scroll bar, that of the opened site
  function open(app, opener) {
    if (state !== 'shut') return; state = 'opening'; leaving = false; from = app.querySelector('.screen'); back = opener; const title = app.querySelector('h3').textContent, link = from.href; name.textContent = title; out.href = link; box.setAttribute('aria-label', title);
    // the Back button of the browser closes the site again
    try { if (!(history.state && history.state.trying)) history.pushState({ trying: true }, ''); steps = history.length; } catch (e) { steps = 0; }
    room.replaceChildren(picture()); box.showModal();
    fly(false, () => { state = 'open'; lock(true); const site = document.createElement('iframe'); site.title = title; site.addEventListener('load', () => site.classList.add('ready')); site.src = link; room.append(site); });
  }
  function shut() {
    if (state === 'shut' || state === 'shutting') return; if (land) land(); state = 'shutting'; lock(false);
    const site = room.querySelector('iframe'), end = () => { state = 'shut'; box.close(); room.replaceChildren(); if (back) back.focus({ preventScroll: true }); }, start = () => { if (site) site.style.visibility = 'hidden'; fly(true, end); };
    if (!site || calm.matches) return start(); site.style.transition = 'none'; site.animate([{ opacity: getComputedStyle(site).opacity }, { opacity: 0 }], { duration: 140, fill: 'forwards' }).finished.then(start, start);
  }
  root.addEventListener('click', e => {
    const a = e.target.closest('.app a'); if (!a || a.href !== a.closest('.app').querySelector('.screen').href || e.ctrlKey || e.metaKey || e.shiftKey || innerWidth <= 900 || matchMedia('(pointer: coarse)').matches) return; // small screens: a tab of its own is nicer to use
    e.preventDefault(); open(a.closest('.app'), a);
  });
  // one step back, unless the visitor moved around inside the site: then those steps belong to the site
  const leave = () => { if (leaving || state === 'shut' || state === 'shutting') return; leaving = true; if (steps && history.length === steps && history.state && history.state.trying) history.back(); else shut(); };
  box.querySelector('.try-shut').addEventListener('click', leave); box.addEventListener('cancel', e => { e.preventDefault(); leave(); }); addEventListener('popstate', shut);
})();
