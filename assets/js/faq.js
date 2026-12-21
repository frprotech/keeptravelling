// The 4x4 drives the question mark in the hero, and stops beside the question that is open in the list.
(() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, hero = document.querySelector('.fq-hero'), list = document.querySelector('.fq-list');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;

  if (hero && !calm) {
    const path = hero.querySelector('.fq-path path'), L = path.getTotalLength(), at = []; for (let i = 0; i <= L; i += 4) { const p = path.getPointAtLength(i); at.push([p.x, p.y]); }
    const rig = hero.querySelector('.fq-rig'), parts = hero.querySelectorAll('.fq-car,.fq-sh'), N = at.length - 1, half = 13; // the wheels stand 52 px before and behind the middle
    const pt = i => { const a = clamp(Math.floor(i), 0, N - 1), f = i - a, p = at[a], q = at[a + 1]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };
    const put = i => { const f = pt(i + half), b = pt(i - half); let a = Math.atan2(f[1] - b[1], f[0] - b[0]) * 180 / Math.PI + 90; if (a < 0) a += 360;
      parts.forEach(e => { e.style.setProperty('--cx', ((f[0] + b[0]) / 2).toFixed(2)); e.style.setProperty('--cy', ((f[1] + b[1]) / 2).toFixed(2)); e.style.setProperty('--ca', a.toFixed(2) + 'deg'); }); };
    const first = half + 4, last = N; let pos = first, goal = last, t0 = 0, free = false, run = 0, was = 0;
    put(pos);
    const tick = t => {
      if (!free) { t0 ||= t + 450; const k = clamp((t - t0) / 5200, 0, 1); pos = first + (last - first) * ease(k); if (k === 1) free = true; }
      else { const d = Math.min(50, t - was) / 16.7, go = clamp((goal - pos) * .055, -3.2, 3.2); pos += go * d; }
      was = t; put(pos);
      run = !free || Math.abs(goal - pos) > .05 ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!run) { was = performance.now(); run = requestAnimationFrame(tick); } };
    wake();
    // once it has arrived the car follows the pointer along the track, and goes back to the water
    const near = e => { const r = rig.getBoundingClientRect(), u = parts[0].offsetWidth / 80, x = (e.clientX - r.left) / u, y = (e.clientY - r.top) / u; let b = 260 ** 2, k = last;
      at.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < b) { b = d; k = i; } }); goal = clamp(k, first, last); wake(); };
    const home = () => { goal = last; wake(); }; let back;
    hero.addEventListener('pointermove', e => e.pointerType === 'mouse' && free && near(e)); hero.addEventListener('pointerleave', e => e.pointerType === 'mouse' && free && home());
    hero.addEventListener('click', e => { if (!free || matchMedia('(hover:hover)').matches) return; near(e); clearTimeout(back); back = setTimeout(home, 3200); });
  }

  if (!list) return;
  const qs = [...list.querySelectorAll('.fq-q')], car = list.querySelector('.fq-mini'), road = list.querySelector('.fq-road');
  let now = qs.find(q => q.open), y = null, raf = 0, mv = 0;
  const spot = () => { const q = now || qs[0], h = q.querySelector('summary').getBoundingClientRect(), top = road.getBoundingClientRect().top; return clamp(h.top + h.height / 2 - top, car.offsetHeight * .62, road.offsetHeight); };
  const drive = () => { const g = spot(), d = g - y; if (calm) y = g; else y += clamp(d * .09, -26, 26); if (Math.abs(d) < .3) y = g; else if (Math.abs(d) > 60) car.classList.toggle('up', d < 0);
    car.style.setProperty('--y', y.toFixed(1) + 'px'); raf = y !== g || mv ? requestAnimationFrame(drive) : 0; };
  const go = () => { if (!raf) raf = requestAnimationFrame(drive); };
  const mark = q => { now = q || now; qs.forEach(d => d.classList.toggle('on', d === q)); go(); };

  // one opens, the other closes, and the one you chose stays where your eyes are
  const jobs = new Map();
  const size = (q, show) => {
    const a = q.lastElementChild, from = q.open ? a.offsetHeight : 0; jobs.get(q)?.cancel(); if (show) q.open = true;
    const to = show ? a.firstElementChild.offsetHeight : 0, done = () => { jobs.delete(q); if (!show) q.open = false; };
    if (calm) return done();
    const m = a.animate([{ height: from + 'px', opacity: from ? 1 : 0 }, { height: to + 'px', opacity: show ? 1 : 0 }], { duration: 480, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' });
    jobs.set(q, m); m.onfinish = () => { done(); m.cancel(); };
  };
  const pick = (q, show = true, hash = true) => {
    const s = q.firstElementChild, y0 = s.getBoundingClientRect().top, old = qs.filter(d => d !== q && d.open);
    mark(show ? q : null); if (show) old.forEach(d => size(d, false)); size(q, show);
    if (hash) history.replaceState(null, '', show ? '#' + q.id : location.pathname + location.search);
    if (!show) return;
    const full = s.offsetHeight + q.querySelector('.fq-a>div').offsetHeight, y1 = clamp(y0, 84, Math.max(84, innerHeight - full - 20)), t0 = performance.now(), dur = calm ? 0 : 560, my = ++mv;
    const stop = () => { if (mv === my) mv = 0; }; ['wheel', 'touchstart', 'keydown'].forEach(n => addEventListener(n, stop, { once: true, passive: true }));
    const hold = t => { if (mv !== my) return; const k = dur ? clamp((t - t0) / dur, 0, 1) : 1, e = 1 - (1 - k) ** 3; scrollBy({ top: s.getBoundingClientRect().top - (y0 + (y1 - y0) * e), behavior: 'instant' }); if (k < 1) requestAnimationFrame(hold); else mv = 0; };
    hold(t0); go();
  };
  qs.forEach((q, i) => {
    q.firstElementChild.addEventListener('click', e => { e.preventDefault(); pick(q, !q.classList.contains('on')); });
    q.querySelector('.fq-next')?.addEventListener('click', () => { const n = qs[i + 1]; pick(n); n.firstElementChild.focus({ preventScroll: true }); });
    q.addEventListener('toggle', () => { if (q.open && !jobs.has(q) && now !== q) mark(q); }); // opened by the browser's own search
  });
  const named = () => qs.find(d => '#' + d.id === location.hash), show = q => requestAnimationFrame(() => q.scrollIntoView({ block: 'start', behavior: 'instant' }));
  const first = named(); if (first) { qs.forEach(d => d.open = d === first); now = first; show(first); }
  qs.forEach(d => d.classList.toggle('on', d === now)); y = spot(); car.style.setProperty('--y', y + 'px');
  addEventListener('hashchange', () => { const q = named(); if (q && q !== now) pick(q, true, false); if (q) show(q); }); new ResizeObserver(go).observe(list);
})();

// Still have a question? The short form under the list: every field must be filled, plus a small sum (a real captcha comes with the form service in WordPress).
// DEMO: no mail server is connected yet. Put the real request inside send() and let it throw when it fails.
(() => {
  const form = document.querySelector('.fq-form'); if (!form) return;
  const ok = document.querySelector('.fq-ok'), go = form.querySelector('[type=submit]'), capQ = form.querySelector('.cap-q');
  const all = [...form.querySelectorAll('input,textarea')].filter(f => f.name !== 'website');
  let capA = 7; const newSum = () => { const a = 2 + Math.floor(Math.random() * 8), b = 1 + Math.floor(Math.random() * 9); capA = a + b; capQ.textContent = `${a} + ${b}`; }; newSum();
  const send = async data => { /* await fetch('…', { method: 'POST', body: data }) */ };
  const fault = f => { const v = f.value.trim();
    if (!v) return 'Please fill this in.';
    if (f.type === 'email' && !/^\S+@\S+\.\S{2,}$/.test(v)) return 'Please check this email address.';
    if (f.name === 'cap' && +v !== capA) return 'Please check the answer.';
    return ''; };
  const show = f => { const m = fault(f); document.getElementById('e-' + f.name).textContent = m; m ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid'); return !m; };
  all.forEach(f => { f.addEventListener('blur', () => f.value && show(f)); f.addEventListener('input', () => f.hasAttribute('aria-invalid') && show(f)); });
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (go.disabled) return;
    const bad = all.filter(f => !show(f)); if (bad.length) return bad[0].focus();
    if (form.elements.website.value) return; // filled only by bots
    const name = form.elements.name.value.trim(); go.disabled = true;
    try { await send(new FormData(form)); } catch { go.disabled = false; return; }
    ok.querySelector('.fq-ty span').textContent = `, ${name}`; form.classList.add('gone'); ok.hidden = false; form.reset(); newSum(); go.disabled = false; ok.focus();
  });
  ok.querySelector('button').onclick = () => { ok.hidden = true; form.classList.remove('gone'); all[0].focus(); };
})();
