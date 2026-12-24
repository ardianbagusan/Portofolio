/* Plain JavaScript, no library, no build step. The words of each project are in work.js, the satin is in satin.js. */
(() => {
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, wide = () => innerWidth > 760;
  const EASE = 'cubic-bezier(.22,1,.36,1)', GLIDE = 'cubic-bezier(.62,.04,.16,1)';
  document.documentElement.classList.add('js');

  /* ---------- while scrolling: top bar, the sentence, slower photographs ---------- */
  const top = $('.top'), sections = $$('main > section'), links = $$('nav a'), fill = $('.fill'), slow = $('[data-slow]'), drift = $$('[data-drift]'); let was = scrollY, busy = false;
  fill.innerHTML = fill.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' '); const words = $$('span', fill);
  // a style is only written when it really changes, which keeps scrolling light on a phone
  const kept = new WeakMap(), put = (el, name, v) => { let k = kept.get(el); if (!k) kept.set(el, k = {}); if (k[name] !== v) { k[name] = v; el.style.setProperty(name, v); } };
  const here = now => links.forEach(a => { const on = !!now && a.hash === '#' + (now.dataset.part || now.id); if (on !== a.hasAttribute('aria-current')) on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  let away = false;
  function move() {
    // first look, then change: the browser lays the page out once per frame at most
    busy = false; const h = innerHeight, end = document.documentElement.scrollHeight - h, y = Math.max(0, Math.min(end, scrollY)), still = calm(), opening = h * (wide() ? .7 : .25); // on a phone the bar gets its background before it reaches the portrait
    const now = y >= end - 4 ? sections[sections.length - 1] : sections.filter(s => s.getBoundingClientRect().top <= h * .4).pop();
    const hold = fill.closest('.belief').getBoundingClientRect(), s = slow.parentElement.getBoundingClientRect(), spots = drift.map(e => e.parentElement.getBoundingClientRect());
    // the bar leaves after a clear move down and returns after a clear move up, so a trembling thumb does not make it flicker
    if (y <= opening) { away = false; was = y; } else if (away ? y < was - 24 : y > was + 24) { away = !away; was = y; } else was = away ? Math.max(was, y) : Math.min(was, y);
    top.classList.toggle('at-start', y < opening); top.classList.toggle('away', away); here(now); grow(end - y); if (still) return;
    // starts just before the sentence settles in the middle, and the last word is done before the page may move on
    const p = (h * .3 - hold.top) / (h * .3 + (hold.height - h) * .86); words.forEach((w, i) => put(w, '--o', Math.max(.16, Math.min(1, (p * (words.length + 5) - i) / 5)).toFixed(2)));
    if (s.bottom > 0 && s.top < h) put(slow, 'transform', `translateY(${((s.top + s.height / 2 - h / 2) * -.075).toFixed(1)}px)`);
    const k = wide() ? 1 : 0; drift.forEach((e, i) => { const r = spots[i]; if (r.bottom > -300 && r.top < h + 300) put(e, 'transform', `translateY(${((r.top + r.height / 2 - h / 2) * e.dataset.drift * k).toFixed(1)}px)`); });
  }
  const ask = () => { if (!busy) { busy = true; requestAnimationFrame(move); } }; addEventListener('scroll', ask, { passive: true });

  /* ---------- the portrait turns slightly towards the pointer ---------- */
  const face = $('.portrait'); let aim = 0, lean = 0, leaning = false;
  const sway = () => { lean += (aim - lean) * .07; face.style.setProperty('--px', lean.toFixed(2) + 'px'); if (Math.abs(aim - lean) > .05) requestAnimationFrame(sway); else leaning = false; };
  $('.hero').addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm()) return; aim = (e.clientX / innerWidth - .5) * -14; if (!leaning) { leaning = true; requestAnimationFrame(sway); } });

  /* ---------- the big number rises when it arrives ---------- */
  $$('.figure').forEach(big => {
    if (calm() || !('IntersectionObserver' in window) || big.getBoundingClientRect().top < innerHeight) return; big.classList.add('wait');
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); big.classList.remove('wait'); big.classList.add('go'); }, { threshold: .5 }); io.observe(big);
  });

  /* ---------- tabs and photographs ---------- */
  const items = $$('.panel'), tabs = $$('.rooms button'), rooms = $$('.room');
  const lift = a => $$('.panel', a.parentElement).forEach(b => b.classList.toggle('on', a === b));
  items.forEach(a => { a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && lift(a)); a.addEventListener('focus', () => lift(a)); }); rooms.forEach(r => lift($('.panel', r)));
  let settle = null;
  function show(id, quiet) {
    tabs.forEach(t => { const on = t.getAttribute('aria-controls') === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    if (settle) settle(); const room = $('#' + id), old = rooms.find(r => !r.hidden && r !== room); if (!old) { rooms.forEach(r => { r.hidden = r !== room; }); return; }
    if (quiet || calm()) { rooms.forEach(r => { r.hidden = r !== room; }); return; }
    const y = old.offsetTop, plain = !wide(); room.hidden = false; lift($('.panel', room)); if (plain) old.hidden = true; else { old.classList.add('under-new'); old.style.top = y + 'px'; old.inert = true; }
    const runs = plain ? [room.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' })] : $$('.panel', room).map((p, i) => p.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0)' }], { duration: 850, delay: i * 60, easing: GLIDE, fill: 'backwards' }));
    settle = () => { settle = null; runs.forEach(r => r.cancel()); old.hidden = true; old.inert = false; old.classList.remove('under-new'); old.style.top = ''; };
    const mine = settle; Promise.all(runs.map(r => r.finished)).then(() => { if (settle === mine) mine(); }, () => {});
  }
  tabs.forEach((t, i) => { t.addEventListener('click', () => show(t.getAttribute('aria-controls'))); t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click(); }); });
  show('r-job', true);
  // the photographs of the other tabs are fetched as soon as this section comes near, so a tab never opens empty
  { const near = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; near.disconnect(); $$('.panel > img').forEach(im => { im.loading = 'eager'; im.decode().catch(() => {}); }); }, { rootMargin: '900px' }); near.observe($('#work')); }

  /* ---------- one project, full screen. Each has its own link, such as #garuda-indonesia ---------- */
  const box = $('.detail'), view = $('.view'), body = $('.body'); let from = null, opener = null, pushed = false, run = null;
  const safe = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const find = () => { let s = ''; try { s = decodeURIComponent(location.hash.slice(1)); } catch (e) { /* broken link */ } return items.find(a => a.dataset.slug === s && window.WORK[s]); };
  const photo = (file, cap) => `<figure><button type="button" data-src="img/${file}.jpg" data-cap="${safe(cap)}" aria-label="Enlarge picture${cap ? ': ' + safe(cap) : ''}"><img src="img/${file}.jpg" alt=""></button>${cap ? `<figcaption>${safe(cap)}</figcaption>` : ''}</figure>`;
  function write(a) {
    const w = window.WORK[a.dataset.slug], next = items[(items.indexOf(a) + 1) % items.length], more = w.pics.filter(p => p[0] !== a.dataset.img);
    body.innerHTML = `<div class="title"><div><h2 id="dt">${safe(w.org)}</h2><p>${safe(w.title)}</p><p class="when">${safe(w.when)}${w.team ? ', team of ' + safe(w.team) : ''}</p></div><img src="img/${a.dataset.img}.jpg" alt="" style="object-position:${a.dataset.p}"></div>
      ${w.nums ? `<ul class="nums">${w.nums.map(n => `<li><b>${safe(n[0])}</b><span>${safe(n[1])}</span></li>`).join('')}</ul>` : ''}
      <div class="story"><div class="words"><p class="intro">${safe(w.intro)}</p>${w.story ? `<dl class="why">${w.story.map(s => `<div><dt>${safe(s[0])}</dt><dd>${safe(s[1])}</dd></div>`).join('')}</dl>` : ''}<ul class="did">${w.did.map(d => `<li>${safe(d)}</li>`).join('')}</ul>
      ${w.links ? `<p class="links">${w.links.map(l => `<a href="${safe(l[1])}" target="_blank" rel="noopener noreferrer">${safe(l[0])}</a>`).join('')}</p>` : ''}</div>
      <div class="pics">${more.map(p => photo(p[0], p[1])).join('')}</div></div>
      <button type="button" class="next" data-next="${next.dataset.slug}">Next project<b>${safe($('b', next).textContent)}</b></button>`;
    body.scrollTop = 0;
  }
  /* The photograph you choose glides to its place on the project page, and back again when you close it.
     Only position, scale and a mask change, so the browser never has to lay the page out again while it moves. */
  const ready = src => { const im = new Image(); im.src = src; return Promise.race([im.decode().catch(() => {}), new Promise(r => setTimeout(r, 400))]); };
  // where the uncropped picture sits when it fills a frame, and the part of it that shows
  function place(im, frame, shows) {
    const r = frame.getBoundingClientRect(), v = shows.getBoundingClientRect(), nw = im.naturalWidth, nh = im.naturalHeight, k = Math.max(r.width / nw, r.height / nh), [px, py] = getComputedStyle(frame).objectPosition.split(' ').map(n => parseFloat(n) / 100);
    return { k, x: r.left + (r.width - nw * k) * px, y: r.top + (r.height - nh * k) * py, v };
  }
  function travel(a, back, done) {
    const small = $('img', a), large = $('.title > img', body), P = place(small, small, a), F = place(large, large, large), A = back ? F : P, B = back ? P : F, ms = back ? 700 : 850, top = Math.max(P.k, F.k);
    const f = document.createElement('div'), im = small.cloneNode(), ghost = a.cloneNode(true), W = innerWidth, H = innerHeight; f.className = 'fly'; $('img', ghost).remove(); ghost.removeAttribute('href'); ghost.classList.add('ghost');
    Object.assign(im.style, { width: im.naturalWidth * top + 'px', height: im.naturalHeight * top + 'px' }); if (!im.naturalWidth) Object.assign(im.style, { width: small.naturalWidth * top + 'px', height: small.naturalHeight * top + 'px' });
    Object.assign(ghost.style, { left: P.v.left + 'px', top: P.v.top + 'px', width: P.v.width + 'px', height: P.v.height + 'px' }); f.append(im, ghost); f.setAttribute('aria-hidden', 'true'); box.append(f); large.style.visibility = 'hidden';
    const mask = g => ({ clipPath: `inset(${g.v.top}px ${W - g.v.right}px ${H - g.v.bottom}px ${g.v.left}px)` }), spot = g => ({ transform: `translate(${g.x}px, ${g.y}px) scale(${g.k / top})` }), how = { duration: ms, easing: GLIDE, fill: 'both' };
    const main = f.animate([mask(A), mask(B)], how), all = [main, im.animate([spot(A), spot(B)], how), ghost.animate(back ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: back ? ms - 300 : 0, easing: 'ease-out', fill: 'both' })];
    main.onfinish = () => { large.style.visibility = ''; done(); if (back) f.remove(); else requestAnimationFrame(() => requestAnimationFrame(() => f.remove())); }; return all;
  }
  const soft = (el, frames, duration, delay = 0) => el.animate(frames, { duration, delay, easing: EASE, fill: 'both' });
  const words2 = () => $$('.title > div > *', body).map((el, i) => soft(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], 800, 260 + i * 70));
  function finish() { if (!run) return; const r = run; run = null; r.all.forEach(x => x.cancel()); $$('.fly', box).forEach(f => f.remove()); const im = $('.title > img', body); if (im) im.style.visibility = ''; if (r.end) r.end(); }
  const play = (all, end) => { const r = run = { all, end }; Promise.all(all.map(x => x.finished)).then(() => { if (run === r) finish(); }, () => {}); };
  let turn = 0; const clear = () => body.getAnimations().forEach(x => x.cancel());
  async function open(a, how) {
    finish(); const mine = ++turn, swap = box.open; from = a;
    if (how === 'still' || calm()) { clear(); show(a.closest('.room').id, true); write(a); if (!swap) box.showModal(); return; }
    await Promise.all([ready(`img/${a.dataset.img}.jpg`), swap ? soft(body, [{ opacity: 1 }, { opacity: 0 }], 220).finished.catch(() => {}) : 0]); if (mine !== turn) return; // a newer click has taken over
    show(a.closest('.room').id, true); write(a); clear(); if (!swap) box.showModal();
    const all = [soft(body, [{ opacity: 0 }, { opacity: 1 }], swap ? 500 : 600), ...words2()]; if (!swap) all.push(soft($('.close'), [{ opacity: 0 }, { opacity: 1 }], 500, 300));
    if (how === 'fly' && !swap) all.push(...travel(a, false, () => {})); play(all);
  }
  function hide() {
    turn++; if (view.open) view.close(); if (!box.open || (run && run.end)) return; finish();
    const end = () => { clear(); box.close(); (opener || from).focus({ preventScroll: true }); opener = null; }; if (calm()) return end();
    const r = from.getBoundingClientRect(), im = $('.title > img', body), near = !opener && body.scrollTop < im.offsetHeight * .5 && r.bottom > 60 && r.top < innerHeight - 60, out = [soft(body, [{ opacity: 1 }, { opacity: 0 }], near ? 520 : 380, near ? 80 : 0), soft($('.close'), [{ opacity: 1 }, { opacity: 0 }], 200)];
    if (near) { lift(from); out.push(...travel(from, true, () => {})); } play(out, end);
  }
  // Closing goes one step back, so the Back button of the browser or phone closes the project too
  function leave() { if (pushed) { pushed = false; return history.back(); } try { history.replaceState(null, '', '#work'); } catch (e) { /* address stays */ } hide(); }
  function go(slug, how, swap) { const a = items.find(r => r.dataset.slug === slug); try { swap ? history.replaceState(null, '', '#' + slug) : (history.pushState(null, '', '#' + slug), pushed = true); } catch (e) { pushed = false; } open(a, how); }
  [...items, ...$$('[data-open]')].forEach(a => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); opener = a.dataset.open ? a : null; go(a.dataset.open || a.dataset.slug, a.dataset.open ? '' : 'fly'); }));
  addEventListener('popstate', () => { const a = find(); if (a) { if (!box.open || from !== a) open(a); } else { pushed = false; hide(); } });
  $('.close').addEventListener('click', leave); box.addEventListener('cancel', e => { if (e.target !== box) return; e.preventDefault(); leave(); });
  body.addEventListener('click', e => {
    const n = e.target.closest('[data-next]'); if (n) { opener = null; go(n.dataset.next, '', true); return $('.close').focus({ preventScroll: true }); }
    const b = e.target.closest('[data-src]'); if (!b) return; $('img', view).src = b.dataset.src; $('img', view).alt = b.dataset.cap; $('p', view).textContent = b.dataset.cap; view.showModal();
  });
  view.addEventListener('click', () => view.close());

  /* ---------- running text. The strip takes exactly the room the page uncovers under the last line, so it never covers anything ---------- */
  const strip = $('.strip'), size = $('.size', strip), tape = $('.running', strip), PACE = 60; let full = 0, slim = 0, rate = 0;
  { const one = tape.innerHTML; tape.innerHTML = `<span>${$('span', tape).innerHTML.repeat(4)}</span>`.repeat(2); if (!one) strip.remove(); }
  const twin = strip.cloneNode(true); box.append(twin); // the same strip for the project page, which covers the whole screen
  const reel = () => [strip, twin].map(s => $('.running', s).getAnimations()[0]);
  function measure() {
    full = size.offsetHeight; slim = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--slim')); rate = 0;
    const time = tape.offsetWidth / 2 / PACE + 's'; [strip, twin].forEach(s => { $('.running', s).style.animationDuration = time; }); twin.style.setProperty('--scale', slim / full); grow();
  }
  function grow(left = document.documentElement.scrollHeight - scrollY - innerHeight) {
    if (!full) return; const high = Math.max(slim, Math.min(full, full - left)), part = (high - slim) / (full - slim);
    put(strip, 'height', high.toFixed(1) + 'px'); put(strip, '--scale', (high / full).toFixed(4)); put(strip, '--solid', (1 - part).toFixed(3));
    const pace = +(part + (1 - part) * 36 / (PACE * slim / full)).toFixed(1); if (pace !== rate) { rate = pace; const a = reel()[0]; if (a) a.updatePlaybackRate(pace); }
  }
  // the strip on the project page continues where the first one is, so nothing seems to change
  new MutationObserver(() => { if (!box.open) return; const [a, b] = reel(); if (a && b) { b.playbackRate = 36 / (PACE * slim / full); b.currentTime = a.currentTime; } }).observe(box, { attributes: true, attributeFilter: ['open'] });

  measure(); move(); let across = innerWidth;
  // on a phone the address bar slides in and out while you scroll; that only changes the height, so nothing has to be measured again
  addEventListener('resize', () => { if (innerWidth !== across) { across = innerWidth; measure(); } ask(); }); if (document.fonts) document.fonts.ready.then(measure);
  const first = find(); if (first) open(first, 'still');
})();
