// Blog page: a journal whose pages turn (buttons, arrow keys, or pull the paper), and the list of every post
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // the journal
  const jr = $('.jr'), L = $$('.pl .wk'), R = $$('.pg.pr .wk'), pl = $('.pl'), pr = $('.pg.pr'), leaf = $('.leaf'), btn = $$('[data-turn]'), N = 14; let at = 0, turn = null, raf = 0;
  // fourteen strips, each one hinged to the edge of the one before it
  const strips = []; { let home = leaf; for (let i = 0; i < N; i++) { const s = document.createElement('div'); s.className = 'st'; s.innerHTML = `<div class="sd f"><div style="--i:${i}"></div></div><div class="sd b"><div style="--i:${i}"></div></div>`; home.append(s); strips.push(s); home = s; } }
  const faces = strips.map(s => ({ s, f: s.children[0], b: s.children[1] }));
  const show = (set, i) => set.forEach((w, k) => w.classList.toggle('on', k === i));
  const ends = () => btn.forEach(b => b.disabled = +b.dataset.turn < 0 ? at === 0 : at === L.length - 1);
  // p runs from 0 (sheet lies on the right) to 1 (sheet lies on the left)
  const pose = p => { const a = 180 * p, bend = 46 * Math.sin(Math.PI * p), first = a - bend * .5, d = bend / (N - 1); let t = 0;
    faces.forEach(({ s, f, b }, i) => { const r = i ? d : first; t += r; s.style.transform = `rotateY(${-r}deg)`; const lift = Math.sin(t * Math.PI / 180);
      f.style.setProperty('--k', (lift * .34).toFixed(3)); b.style.setProperty('--k', (lift * .16).toFixed(3)); });
    pr.style.setProperty('--k', (Math.sin(Math.PI * Math.min(1, p * 1.35)) * .2).toFixed(3)); pl.style.setProperty('--k', (Math.sin(Math.PI * Math.max(0, (p - .35) / .65)) * .16).toFixed(3)); };
  const begin = dir => { const to = at + dir; if (to < 0 || to >= L.length) return false; const lo = Math.min(at, to), hi = Math.max(at, to);
    faces.forEach(({ f, b }) => { f.firstChild.replaceChildren(R[lo].cloneNode(true)); b.firstChild.replaceChildren(L[hi].cloneNode(true)); });
    $$('.wk', leaf).forEach(w => { w.classList.add('on'); $$('img', w).forEach(i => i.loading = 'eager'); $$('a', w).forEach(a => a.tabIndex = -1); });
    turn = { dir, to, p: dir > 0 ? 0 : 1 }; leaf.hidden = false; show(R, hi); show(L, lo); pose(turn.p); return true; };
  const finish = done => { if (done) at = turn.to; show(L, at); show(R, at); leaf.hidden = true; pr.style.removeProperty('--k'); pl.style.removeProperty('--k'); turn = null; ends(); near(); };
  const run = (done, ms = 950) => { const from = turn.p, goal = (turn.dir > 0) === done ? 1 : 0, t0 = performance.now(), span = Math.max(220, ms * Math.abs(goal - from)); turn.run = true;
    const step = t => { const k = Math.min(1, (t - t0) / span), q = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; turn.p = from + (goal - from) * q; pose(turn.p); k < 1 ? raf = requestAnimationFrame(step) : finish(done); }; raf = requestAnimationFrame(step); };
  const go = dir => { if (turn) { if (!turn.run) return; cancelAnimationFrame(raf); finish(true); } if (calm) { const to = at + dir; if (to < 0 || to >= L.length) return; at = to; show(L, at); show(R, at); ends(); near(); } else if (begin(dir)) run(true); };
  // the neighbours' photographs are fetched early, so no sheet turns over empty
  const near = () => [at - 1, at + 1, at + 2].forEach(i => L[i] && $$('img', L[i]).forEach(m => { m.loading = 'eager'; new Image().src = m.src; }));
  btn.forEach(b => b.onclick = () => go(+b.dataset.turn));
  jr.addEventListener('keydown', e => { if (e.target !== jr) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(d); } });
  // pull a page by hand
  let grab = null, pulled = false; jr.classList.add('can');
  jr.addEventListener('pointerdown', e => { if (e.button || turn || !e.target.closest('.pg')) return; pulled = false; grab = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
  jr.addEventListener('dragstart', e => e.preventDefault());
  addEventListener('pointermove', e => { if (!grab || e.pointerId !== grab.id) return; const dx = e.clientX - grab.x;
    if (!turn) { if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - grab.y)) return; if (calm || !begin(dx < 0 ? 1 : -1)) { grab = null; return; } pulled = true; getSelection().removeAllRanges(); document.body.style.userSelect = 'none'; }
    const far = pr.offsetWidth * (innerWidth < 761 ? .95 : 1.7), q = Math.max(0, Math.min(1, -dx * turn.dir / far)); turn.p = turn.dir > 0 ? q : 1 - q; pose(turn.p); grab.q = q; });
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, e => { if (!grab || e.pointerId !== grab.id) return; const q = grab.q || 0; grab = null; document.body.style.userSelect = ''; if (turn && !turn.run) run(q > .22 && t === 'pointerup'); }));
  jr.addEventListener('click', e => { if (pulled) { e.preventDefault(); e.stopPropagation(); pulled = false; } }, true);
  ends(); near();
  // once, the corner lifts a little to show that the paper moves
  if (!calm) setTimeout(() => { if (turn || at || scrollY > 200 || !begin(1)) return; const t0 = performance.now(); turn.run = true; const step = t => { const k = Math.min(1, (t - t0) / 1300); if (!turn) return; turn.p = .13 * Math.sin(Math.PI * k) ** 2; pose(turn.p); k < 1 ? raf = requestAnimationFrame(step) : finish(false); }; raf = requestAnimationFrame(step); }, 1500);

  // every post: search, order, pages
  const PER = 12, form = $('.shelf .seek'), q = form.q, sort = form.sort, list = $('.posts'), rows = $$('.bpo'), pages = $('.shelf .pages'), said = $('.shelf [role=status]'), sec = $('#list'); let page = 0;
  const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(), name = r => $('h3', r).textContent, az = (a, b) => name(a).localeCompare(name(b), 'en'), id = r => +r.dataset.i, date = r => r.dataset.d;
  const order = new Map(rows.map((r, i) => [r, i])), by = { new: (a, b) => order.get(a) - order.get(b), old: (a, b) => date(a).localeCompare(date(b)) || order.get(b) - order.get(a), az, za: (a, b) => az(b, a), idn: (a, b) => id(b) - id(a), ido: (a, b) => id(a) - id(b) };
  const none = document.createElement('p'); none.className = 'none'; none.hidden = true; list.after(none);
  const draw = () => { const w = plain(q.value.trim()).split(/\s+/).filter(Boolean), all = rows.filter(r => { const t = plain(name(r)); return w.every(x => t.includes(x)); }).sort(by[sort.value] || by.new), end = Math.max(0, Math.ceil(all.length / PER) - 1); page = Math.max(0, Math.min(page, end));
    rows.forEach(r => r.hidden = true); const now = all.slice(page * PER, page * PER + PER); now.forEach(r => r.hidden = false); list.prepend(...now);
    pages.hidden = !end; $$('button', pages).forEach((b, i) => { b.hidden = i > end; b.classList.toggle('on', i === page); i === page ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
    none.hidden = all.length > 0; none.textContent = all.length ? '' : `No posts found for “${q.value.trim()}”`; said.textContent = `${all.length} ${all.length === 1 ? 'post' : 'posts'}`;
    const u = new URLSearchParams(); if (q.value.trim()) u.set('q', q.value.trim()); if (sort.value !== 'new') u.set('sort', sort.value); if (page) u.set('pg', page + 1); try { history.replaceState(null, '', location.pathname + (u.size ? '?' + u : '') + location.hash); } catch { } };
  const rise = () => { const y = sec.getBoundingClientRect().top + scrollY - 40; scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); };
  let t; q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { page = 0; draw(); }, 160); }); sort.addEventListener('change', () => { page = 0; draw(); }); form.addEventListener('submit', e => { e.preventDefault(); page = 0; draw(); rise(); });
  $$('button', pages).forEach((b, i) => b.onclick = () => { page = i; draw(); rise(); });
  const u = new URLSearchParams(location.search); q.value = u.get('q') || ''; sort.value = by[u.get('sort')] ? u.get('sort') : 'new'; page = (parseInt(u.get('pg')) || 1) - 1; draw();
})();
