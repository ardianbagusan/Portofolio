/* The journey: many loose threads that slowly become one line. The section stays in place while you scroll and the years pass sideways.
   The words and photographs are in index.html. The threads are drawn here, on the canvas behind them; the large pale years lie behind the canvas.
   Without this script, on a very low screen, or when a visitor asked for less motion, the row can simply be scrolled sideways. */
(() => {
  const root = document.querySelector('.journey'); if (!root) return;
  const stage = root.querySelector('.stage'), track = root.querySelector('.track'), cv = root.querySelector('.threads'), pen = cv.getContext('2d'), stops = [...root.querySelectorAll('.stop')], box = document.querySelector('.detail');
  const calm = matchMedia('(prefers-reduced-motion: reduce), (max-height: 480px)').matches, TAU = Math.PI * 2, clamp = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t);
  // the first thread is the main one; the others move around it and end up on top of it
  const threads = Array.from({ length: 17 }, (_, i) => ({ p: Math.random() * TAU, q: Math.random() * TAU, s: .16 + Math.random() * .2, f: .5 + (i % 4) * .15, size: i ? .5 + Math.random() * .5 : .25, ink: i ? .3 + Math.random() * .4 : 1, wide: i ? .9 + Math.random() * .4 : 2.6, late: i ? Math.random() * 110 : 0 }));
  const years = document.createElement('div'); years.className = 'years'; years.setAttribute('aria-hidden', 'true'); stage.prepend(years);
  const marks = stops.filter(s => s.dataset.year).map(s => { const el = document.createElement('span'); el.innerHTML = `<i><b>${s.dataset.year}</b><b>${s.dataset.year}</b></i>`; years.append(el); return { s, el, x: 0, w: 0 }; });
  let W = 0, H = 0, total = 0, travel = 0, step = 12, nodes = [], grid = [], blue = null, off = 0, head = 0, clock = Math.random() * 60, last = 0, seen = false, on = false, fling = 0;

  // where the bundle runs at x, and how far the threads may stray: wide between two moments, tight at a moment, less and less over the years
  function at(x) {
    const i = nodes.findIndex(n => x < n.x1), end = nodes.length - 1; if (i < 0) return { y: nodes[end].y, wide: 0, t: 0, i: end + 1, low: 1 };
    const b = nodes[i], a = nodes[i - 1] || { x1: b.x0 - Math.max(W * .8, b.x0 * 1.25), y: H * .66 }; if (x >= b.x0) return { y: b.y, wide: 0, t: 1, i, low: 1 };
    const gap = b.x0 - a.x1, t = (x - a.x1) / gap, wide = Math.sin(Math.PI * t) ** 2 * Math.min(H * (.03 + .2 * (1 - i / end)), gap * .42) * (i === end ? .25 : 1);
    // after a dot the words are below, so there the threads stay above them
    return { y: a.y + (b.y - a.y) * ease(t), wide, t, i, low: a.words ? .06 + .94 * clamp((b.x0 - a.words - 110) / 130) * ease(clamp((x - a.words + 40) / 170)) : 1 };
  }

  function measure() {
    W = stage.clientWidth; H = stage.clientHeight; total = track.offsetWidth; travel = Math.max(0, total - W); step = W > 760 ? 12 : 8;
    if (!calm) root.style.height = `calc(${H}px + ${travel}px)`;
    const k = Math.min(devicePixelRatio || 1, W > 760 ? 1.5 : 2), t = track.getBoundingClientRect(); cv.width = Math.round(W * k); cv.height = Math.round(H * k); pen.setTransform(k, 0, 0, k, 0, 0); pen.lineJoin = pen.lineCap = 'round';
    nodes = stops.map(s => { const a = s.getBoundingClientRect(), knot = s.querySelector('.knot'), dot = knot.classList.contains('dot'), left = a.left - t.left, y = knot.offsetTop + knot.offsetHeight / 2; return { el: s, in: s.classList.contains('in'), left, x0: left - (dot ? 0 : 6), x1: left + knot.offsetWidth + 6, words: dot ? a.right - t.left : 0, y }; });
    // the path never changes, so it is worked out once, on fixed points that travel along with the page
    grid = []; for (let x = -step * 2; x <= total + step * 3; x += step) grid.push(at(x));
    // the years never touch each other. Every year is there twice, thin and bold; both get the same width, so one can melt into the other
    marks.forEach(m => { m.x = nodes[stops.indexOf(m.s)].left; }); const size = Math.round(Math.min(H * .27, W * .36, ...marks.slice(1).map((m, i) => (m.x - marks[i].x) / 2.45))); years.style.fontSize = size + 'px';
    marks.forEach(m => { const [thin, bold] = m.el.querySelectorAll('b'); bold.style.letterSpacing = ''; m.w = thin.offsetWidth; bold.style.letterSpacing = `${(-.06 * size - (bold.offsetWidth - m.w) / 4).toFixed(2)}px`; });
  }

  // the year of the part you are looking at is the large one. It waits at the left edge until the next year pushes it away
  function date() {
    const edge = W > 760 ? Math.min(60, Math.max(20, W * .034)) : 20, last = nodes[nodes.length - 1].left; let now = 0; marks.forEach((m, i) => { if (m.x - off < W * .52) now = i; });
    marks.forEach((m, i) => { const next = (i + 1 < marks.length ? marks[i + 1].x : last) - off - m.w * 1.08, x = Math.min(Math.max(m.x - off, edge), Math.max(next, m.x - off)); m.el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; if (m.on !== (i === now)) { m.on = i === now; m.el.classList.toggle('now', m.on); } });
  }

  function draw() {
    date();
    pen.clearRect(0, 0, W, H); const from = Math.max(0, Math.floor(off / step)), to = Math.min(grid.length - 1, from + Math.ceil(W / step) + 5);
    blue = pen.createLinearGradient(-off, 0, total - off, 0); blue.addColorStop(0, '#8DB2F5'); blue.addColorStop(.45, '#3F70DB'); blue.addColorStop(1, '#132B6B'); pen.strokeStyle = blue;
    threads.forEach((h, n) => {
      const end = head - off - h.late, first = (from - 2) * step - off; if (end < first) return; pen.beginPath(); let px = 0, py = 0;
      for (let j = from; j <= to; j++) {
        const r = grid[j]; let x = (j - 2) * step - off, y = r.y;
        if (r.wide) { const d = r.wide * h.size * (.84 * Math.sin(r.t * TAU * h.f + h.p + r.i * (n + 1) * 1.7 + clock * h.s) + .16 * Math.sin(r.t * TAU * 1.15 + h.q + r.i * 2.3 - clock * h.s * 1.3)); y += r.low === 1 ? d : (d * (1 + r.low) - (Math.sqrt(d * d + 400) - 20) * (1 - r.low)) / 2; }
        if (j === from) pen.moveTo(x, y); else { if (x > end) { const c = clamp((end - px) / (x - px)); pen.lineTo(px + (x - px) * c, py + (y - py) * c); break; } pen.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); } px = x; py = y;
      }
      pen.globalAlpha = h.ink; pen.lineWidth = h.wide; pen.stroke();
    });
    pen.globalAlpha = 1;
  }

  if (calm) { const still = () => { off = stage.scrollLeft; head = 1e6; cv.style.transform = years.style.transform = `translateX(${off}px)`; draw(); }, again = () => { measure(); still(); }; stage.addEventListener('scroll', still, { passive: true }); addEventListener('resize', again); again(); if (document.fonts) document.fonts.ready.then(again); return; }

  root.classList.add('live'); const glide = matchMedia('(pointer: coarse)').matches ? 15 : 7.5; // a mouse wheel moves in steps, so there the row follows more softly
  function tick(now) {
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; clock += dt;
    if (Math.abs(fling) > .4) { scrollBy({ top: fling * dt * 60, behavior: 'instant' }); fling *= Math.exp(-dt * 3.6); } else fling = 0;
    const top = root.getBoundingClientRect().top, aim = Math.max(0, Math.min(travel, -top)), tip = top > 0 ? W * .9 * clamp((H - top) / H * 1.15) : aim + W * (.9 + .2 * aim / (travel || 1));
    off = Math.abs(aim - off) > W * 1.6 ? aim : off + (aim - off) * (1 - Math.exp(-dt * glide)); if (Math.abs(aim - off) < .05) off = aim; head = Math.abs(tip - head) > W * 2 ? tip : head + (tip - head) * (1 - Math.exp(-dt * 6));
    track.style.transform = `translate3d(${(-off).toFixed(2)}px,0,0)`;
    nodes.forEach(n => { if (!n.in && head > n.x0 + W * .1) { n.in = true; n.el.classList.add('in'); const m = marks.find(k => k.s === n.el); if (m) m.el.classList.add('in'); } }); draw();
    if (seen && !document.hidden && !(box && box.open)) requestAnimationFrame(tick); else on = false;
  }
  const go = () => { if (seen && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } }, again = () => { measure(); go(); };
  let across = innerWidth; again();
  addEventListener('resize', () => { if (innerWidth !== across || stage.clientHeight !== H) { across = innerWidth; again(); } }); if (document.fonts) document.fonts.ready.then(again);
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; go(); }, { rootMargin: '60px' }).observe(root);
  // the photographs are made ready before the section arrives, so nothing has to load while the row moves
  const near = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; near.disconnect(); track.querySelectorAll('img').forEach(im => { im.loading = 'eager'; im.decode().catch(() => {}); }); }, { rootMargin: '1500px' }); near.observe(root);
  document.addEventListener('visibilitychange', go); if (box) box.addEventListener('close', go);

  // on a phone a sideways swipe works too
  let hold = null; stage.addEventListener('pointerdown', e => { fling = 0; hold = e.pointerType === 'touch' ? { x: e.clientX, y: e.clientY, t: e.timeStamp, on: false, v: 0 } : null; });
  stage.addEventListener('pointermove', e => { if (!hold || e.pointerType !== 'touch') return; const dx = e.clientX - hold.x; if (!hold.on && !(Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - hold.y))) return; hold.on = true; scrollBy({ top: -dx, behavior: 'instant' }); hold.v = -dx / Math.max(1, e.timeStamp - hold.t) * 16; hold.x = e.clientX; hold.t = e.timeStamp; });
  stage.addEventListener('pointerup', () => { if (hold && hold.on) fling = Math.max(-60, Math.min(60, hold.v)); hold = null; }); stage.addEventListener('pointercancel', () => { hold = null; });
  // with the keyboard: bring the moment that has the focus into view
  track.addEventListener('focusin', e => { if (!e.target.matches(':focus-visible')) return; const n = nodes.find(k => k.el.contains(e.target)), r = n && n.el.getBoundingClientRect(); if (n && (r.left < 0 || r.right > W)) scrollTo({ top: scrollY + root.getBoundingClientRect().top + Math.max(0, Math.min(travel, n.x0 - W * .3)), behavior: 'instant' }); });
})();
