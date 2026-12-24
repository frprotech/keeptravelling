// Properties page: keys that swing and open a country, photographs laid in full lines, and door hangers
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, PER = 12;

  // everything that hangs, swings. Each one is a small pendulum pushed by the cursor, by a finger on the rail, or by being hung up
  const hung = new Map(); let run = 0, last = 0;
  const push = (el, v) => { if (calm) return; let s = hung.get(el); if (!s) hung.set(el, s = { a: 0, v: 0, k: el.classList.contains('hang') ? 26 : 44, max: el.classList.contains('hang') ? 3 : 15 }); s.v = Math.max(-170, Math.min(170, s.v + v)); s.on = true; if (!run) { last = performance.now(); run = requestAnimationFrame(tick); } };
  const tick = t => {
    const dt = Math.min(.032, (t - last) / 1000); last = t; let live = false;
    hung.forEach((s, el) => { if (!s.on) return; s.v += (-s.k * s.a - 1.7 * s.v) * dt; s.a += s.v * dt; if (Math.abs(s.a) > s.max) { s.a = Math.sign(s.a) * s.max; s.v *= -.2; }
      if (Math.abs(s.a) < .03 && Math.abs(s.v) < .2) { s.a = s.v = 0; s.on = false; } else live = true; el.style.setProperty('--a', s.a.toFixed(3) + 'deg'); });
    run = live ? requestAnimationFrame(tick) : 0;
  };
  document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const el = e.target.closest?.('[data-sw]'); if (el) push(el, -Math.max(-40, Math.min(40, e.movementX)) * (el.classList.contains('hang') ? .16 : 1.1)); }, { passive: true });
  const row = $('.keys'), keys = $$('.keys .key'); let was = 0;
  row.addEventListener('scroll', () => { const d = row.scrollLeft - was; was = row.scrollLeft; keys.forEach((k, i) => push(k, d * (.5 + i % 3 * .12))); }, { passive: true });
  // a key is hung up as soon as its picture is here, so a name never floats without its tag
  keys.forEach((k, i) => { const im = $('img', k), up = () => setTimeout(() => { k.classList.add('up'); push(k, (i % 2 ? -1 : 1) * (26 + i * 7 % 22)); }, calm ? 0 : 60 + i * 45); im.complete ? up() : ['load', 'error'].forEach(n => im.addEventListener(n, up, { once: true })); });
  const seen = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach(e => { seen.unobserve(e.target); e.target.classList.contains('hang') ? push(e.target, 13) : e.target.classList.add('in'); }), { threshold: .3 });
  $$('.hang,.over').forEach(x => seen.observe(x));

  // one list, reached by a key on the wall or by the menus
  const form = $('.pick'), chips = $$('.chips .chip'), title = $('.pk-t'), sel = new Set(), sort = form.sort, wall = $('.wall'), box = $('.shots'), stays = $$('.stay'), pages = $('.pages'), peg = $('.peg'), said = $('[role=status]'), list = $('#list');
  const name = s => $('h2', s).textContent; let page = 0;

  // break the photographs into lines so that every line ends flush and none is cropped much
  const lay = () => {
    const on = stays.filter(s => !s.hidden).sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1), W = box.getBoundingClientRect().width - .6; if (!on.length || !W) return;
    const g = parseFloat(getComputedStyle(box).columnGap), goal = W > 900 ? 318 : W > 600 ? 262 : W > 440 ? 240 : 224, cap = W > 900 ? 520 : W > 600 ? 440 : 400, most = W > 900 ? 7 : W > 600 ? 4 : 2, slim = W > 600 ? 160 : 146, r = on.map(s => Math.max(.7, Math.min(1.95, parseFloat(s.style.getPropertyValue('--r0') || s.style.getPropertyValue('--r'))))), n = r.length;
    const best = [0], from = [0], tall = (i, j) => (W - g * (j - i - 1)) / r.slice(i, j).reduce((a, b) => a + b, 0);
    for (let j = 1; j <= n; j++) { best[j] = Infinity; for (let i = Math.max(0, j - most); i < j; i++) { const h = tall(i, j), thin = Math.min(...r.slice(i, j)) * h, c = best[i] + ((h - goal) / goal) ** 2 * (h < goal ? 2.2 : 1) + (thin < slim ? (slim - thin) / 24 : 0); if (c < best[j]) { best[j] = c; from[j] = i; } } }
    for (let j = n; j > 0; j = from[j]) { const i = from[j], h = Math.min(cap, tall(i, j)); if (j - i === 1 && W < 600) r[i] = Math.max(r[i], W / h); for (let k = i; k < j; k++) { const s = on[k]; if (!s.style.getPropertyValue('--r0')) s.style.setProperty('--r0', s.style.getPropertyValue('--r')); s.style.setProperty('--r', r[k].toFixed(4)); s.style.flex = `0 0 ${Math.floor(r[k] * h * 100) / 100 - .02}px`; } }
  };

  const draw = () => {
    const cs = [...sel], dir = sort.value === 'za' ? -1 : 1, all = stays.filter(s => !cs.length || s.dataset.c.split(' ').some(x => sel.has(x))).sort((a, b) => dir * name(a).localeCompare(name(b), 'en'));
    const end = Math.max(0, Math.ceil(all.length / PER) - 1); page = Math.max(0, Math.min(page, end));
    stays.forEach(s => s.hidden = true); all.slice(page * PER, page * PER + PER).forEach(s => { s.hidden = false; box.append(s); });
    pages.hidden = !end; $$('button', pages).forEach((b, i) => { b.hidden = i > end; b.classList.toggle('on', i === page); i === page ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
    // every chosen key leaves the wall and hangs beside its properties; a click on it hangs it back
    const held = keys.filter(k => sel.has(k.dataset.c)); keys.forEach(k => k.parentNode.classList.toggle('gone', held.includes(k)));
    $$('li', peg).forEach(li => { if (!sel.has(li.dataset.c)) li.remove(); });
    held.forEach(k => {
      let li = $(`li[data-c="${k.dataset.c}"]`, peg);
      if (!li) {
        li = document.createElement('li'); li.dataset.c = k.dataset.c; const h = document.createElement('button'); h.type = 'button'; h.className = 'key up'; h.innerHTML = k.innerHTML; h.style.cssText = k.style.cssText; h.style.removeProperty('--a'); h.toggleAttribute('data-k', 'k' in k.dataset); h.setAttribute('data-sw', ''); h.setAttribute('aria-label', 'Remove ' + $('b', k).textContent);
        h.onclick = () => { sel.delete(k.dataset.c); page = 0; draw(); chips.find(b => b.dataset.c === k.dataset.c)?.focus({ preventScroll: true }); push(k, 90); };
        li.append(h, k.parentNode.querySelector('.hook').cloneNode(true)); push(h, 120);
      }
      peg.append(li);
    });
    peg.dataset.n = held.length > 4 ? 'many' : held.length > 2 ? 'four' : held.length;
    peg.hidden = !held.length; wall.classList.toggle('has', !!held.length); wall.hidden = !all.length; lay();
    const label = cs.length ? chips.filter(b => sel.has(b.dataset.c)).map(b => b.textContent).join(' & ') : chips[0].textContent;
    title.textContent = label; chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.c ? sel.has(b.dataset.c) : !cs.length));
    said.textContent = label + ': ' + all.slice(page * PER, page * PER + PER).map(name).join(', ');
    const u = new URLSearchParams(); cs.forEach(v => u.append('destination', v)); if (dir < 0) u.set('sort', 'za'); if (page) u.set('property_page', page + 1);
    try { history.replaceState(null, '', location.pathname + (u.size ? '?' + u : '') + location.hash); } catch { }
  };
  const rise = () => scrollTo({ top: list.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(list).paddingTop) - 96, behavior: calm ? 'auto' : 'smooth' });
  keys.forEach(k => k.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); sel.clear(); sel.add(k.dataset.c); page = 0; draw(); rise(); chips.find(b => b.dataset.c === k.dataset.c)?.focus({ preventScroll: true }); }));
  sort.addEventListener('change', () => { page = 0; draw(); });
  // country chips: pick one, two or more; All destinations clears them
  chips.forEach(b => b.addEventListener('click', () => { const v = b.dataset.c; if (!v) sel.clear(); else sel.has(v) ? sel.delete(v) : sel.add(v); page = 0; draw(); }));
  form.addEventListener('submit', e => { e.preventDefault(); page = 0; draw(); rise(); });
  $$('button', pages).forEach((b, i) => b.onclick = () => { page = i; draw(); rise(); });

  const u = new URLSearchParams(location.search); u.getAll('destination').forEach(d => chips.some(b => b.dataset.c === d && d) && sel.add(d)); sort.value = u.get('sort') === 'za' ? 'za' : 'az'; page = (parseInt(u.get('property_page')) || 1) - 1;
  draw(); new ResizeObserver(() => requestAnimationFrame(lay)).observe(wall);
})();
