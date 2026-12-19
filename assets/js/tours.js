// Tours page: map, filters, search, sorting and pages all work on the same list of trips
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, PER = 15;
  const box = $('.trips'), trips = $$('.trip'), boxes = $$('.filt input'), found = $('.found'), pages = $('.pages'), sort = $('.sort select'), find = $('.find'), res = $('.res');
  const word = t => t.replace(/\s+/g, ' ').trim(), title = t => word($('.t-n', t).textContent), label = b => word(b.parentElement.textContent).replace(/\s*\(\d+\)$/, '');
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  let page = 0, q = '';

  const names = Object.fromEntries(boxes.map(b => [b.value, label(b).toLowerCase()]));
  const text = new Map(trips.map(t => [t, (title(t) + ' ' + $('.t-d', t).textContent + ' ' + (t.dataset.c + ' ' + t.dataset.a).split(' ').map(k => names[k] || '').join(' ')).toLowerCase()]));
  const order = { new: 0, old: () => -1, az: (a, b) => title(a).localeCompare(title(b), 'en', { numeric: true }), za: (a, b) => title(b).localeCompare(title(a), 'en', { numeric: true }) };

  const draw = () => {
    const on = n => boxes.filter(b => b.name === n && b.checked).map(b => b.value), c = on('destination'), a = on('activities'), bits = q.toLowerCase().split(/\s+/).filter(Boolean);
    let list = trips.filter(t => (!c.length || c.some(k => t.dataset.c.split(' ').includes(k))) && (!a.length || a.some(k => t.dataset.a.split(' ').includes(k))) && bits.every(w => text.get(t).includes(w)));
    if (sort.value === 'old') list.reverse(); else if (order[sort.value]) list.sort(order[sort.value]);
    const last = Math.max(0, Math.ceil(list.length / PER) - 1); page = Math.min(page, last);
    const part = list.slice(page * PER, page * PER + PER);
    trips.forEach(t => { t.hidden = true; t.classList.remove('w', 'far'); });
    // two, one wide, then two, two, two. Upright photos never go in a wide place, and nobody is left alone on the last line
    const tall = t => 'tall' in t.dataset, starts = []; let col = 0, since = 0, need = 2;
    part.forEach(t => { t.hidden = false; box.append(t);
      if (!col) { if (since >= need && !tall(t)) { t.classList.add('w'); since = 0; need = 6; return; } starts.push(t); }
      col ^= 1; since++; });
    if (col) (starts.reverse().find(t => !tall(t)) || part[part.length - 1]).classList.add('w');
    res.classList.toggle('empty', !list.length); box.hidden = !list.length; pages.hidden = !last;
    $$('button', pages).forEach((b, i) => { b.hidden = i > last; b.classList.toggle('on', i === page); i === page ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
    found.innerHTML = `<b>${list.length} Prepackaged ${list.length === 1 ? 'Tour' : 'Tours'}</b>`;
    const drop = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = X; b.prepend(t); b.setAttribute('aria-label', 'Remove ' + t); b.onclick = f; found.append(b); };
    boxes.filter(b => b.checked).forEach(b => drop(label(b), () => { b.checked = false; change(); }));
    if (q) drop(q, () => { q = find.q.value = ''; change(); });
    $$('.mc').forEach(m => m.classList.toggle('on', c.includes(m.dataset.c)));
    const u = new URLSearchParams(); if (q) u.set('q', q); c.forEach(v => u.append('destination', v)); a.forEach(v => u.append('activities', v));
    try { history.replaceState(null, '', location.pathname + (u.size ? '?' + u : '') + location.hash); } catch { }
  };
  const rise = el => { const y = el.getBoundingClientRect().top + scrollY - 92; if (scrollY > y || el !== res) scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); };
  const wide = matchMedia('(min-width:941px)');
  const change = () => { page = 0; draw(); if (wide.matches) rise(res); };

  boxes.forEach(b => b.addEventListener('change', change));
  sort.addEventListener('change', () => { page = 0; draw(); });
  $$('button', pages).forEach((b, i) => b.onclick = () => { page = i; draw(); rise($('.bar')); });
  find.addEventListener('submit', e => { e.preventDefault(); q = word(find.q.value); find.q.blur(); page = 0; draw(); rise($('.bar')); });
  find.q.addEventListener('input', () => { if (!find.q.value && q) { q = ''; draw(); } });

  // the map and the list of names are one control, and a trip under the cursor shows where it goes
  const hot = c => $$('.mc').forEach(m => { const is = (c || '').split(' ').includes(m.dataset.c); m.classList.toggle('hot', is); if (is && !m.matches(':hover')) m.parentNode.append(m); });
  $$('.mc').forEach(m => m.addEventListener('click', () => { const b = boxes.find(x => x.value === m.dataset.c); b.checked = !b.checked; change(); }));
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const n = e.target.closest?.('.mc,.f-d label,.trip'); hot(n && n.dataset.c); });
  box.addEventListener('focusin', e => hot(e.target.closest('.trip')?.dataset.c));

  // the panel stays beside the trips. If it is taller than the window its end stays in view, not its start
  const panel = $('.f-in'), det = $$('.filt details');
  const seat = () => panel.style.setProperty('--top', Math.min(88, innerHeight - panel.offsetHeight - 12) + 'px');
  const fold = () => { det.forEach(d => d.open = innerWidth > 760); seat(); };
  matchMedia('(max-width:760px)').addEventListener('change', fold); fold(); addEventListener('resize', seat); det.forEach(d => d.addEventListener('toggle', seat)); document.fonts?.ready.then(seat);

  const u = new URLSearchParams(location.search); q = find.q.value = word(u.get('q') || '');
  boxes.forEach(b => b.checked = u.getAll(b.name).includes(b.value));
  draw();

  // explore more: a dotted trail past the pictures, with the sun on it
  const more = $('.more'), path = $('.trail path'), sun = $('.t-sun'); let len = 0;
  const lay = () => {
    if (!wide.matches) return len = 0;
    const o = more.getBoundingClientRect(), at = s => { const r = $(s, more).getBoundingClientRect(), k = r.left - o.left, y = r.top - o.top; return { l: k, t: y, r: k + r.width, b: y + r.height, x: k + r.width / 2, y: y + r.height / 2 }; };
    const h = at('h2'), a = at('.m-a'), c = at('.m-c'), p = at('.m-3 p');
    const x0 = h.l + 34, y0 = h.b + 44, gap = (a.b + c.t) / 2;
    path.setAttribute('d', `M${x0} ${y0} C${x0 + 30} ${a.t - 10} ${a.x - 160} ${a.t - 120} ${a.x} ${a.t + 40} S${a.x - 260} ${a.b - 60} ${a.x - 200} ${a.b + 10} S${a.x + 120} ${gap + 40} ${c.x - 60} ${gap} S${c.r - 40} ${c.t - 50} ${c.r - 90} ${c.t + 60} S${c.x} ${c.b - 80} ${c.x - 120} ${c.b + 20} S${p.x} ${c.b + 70} ${p.l} ${c.b + 34}`);
    len = path.getTotalLength(); walk();
  };
  const walk = () => { if (!len) return; const r = more.getBoundingClientRect(), k = calm ? 0 : Math.max(0, Math.min(1, (innerHeight * .62 - r.top) / (r.height - innerHeight * .1))), d = path.getPointAtLength(len * k); sun.style.transform = `translate(${d.x}px,${d.y}px)`; };
  lay(); addEventListener('resize', lay); addEventListener('load', lay); new ResizeObserver(lay).observe(more); addEventListener('scroll', walk, { passive: true });
})();
