// Destinations page: the living map, the search and sort, cards that open out of their country, and the balloon
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // one country at a time stands up and gets a flag. The cursor decides, otherwise the map walks by itself
  const sea = $('.sea'), up = $('.up'), flag = $('.flag'), lands = $$('.land'); let now = -1, held = false, seen = true;
  const raise = i => {
    if (i === now) return; now = i; up.replaceChildren(); flag.classList.remove('on'); if (i < 0) return;
    const l = lands[i], g = $('g', l), [x, y] = l.dataset.at.split(' ').map(Number), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'), b = g.getBBox();
    u.setAttribute('href', '#' + g.id); u.style.setProperty('--k', Math.min(1.7, 1 + 22 / Math.max(b.width, b.height))); up.append(u);
    flag.firstChild.textContent = l.dataset.n; flag.style.left = x / 10.1 + '%'; flag.style.top = y / 9.3 + '%'; flag.classList.toggle('l', x > 600); void flag.offsetWidth; flag.classList.add('on');
  };
  lands.forEach((l, i) => { l.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { held = true; raise(i); } }); l.addEventListener('pointerleave', () => held = false); });
  new IntersectionObserver(e => seen = e[0].isIntersecting).observe(sea);
  const start = lands.findIndex(l => l.dataset.n === 'Kenya'); raise(start);
  if (!calm) setInterval(() => { if (!held && seen && !document.hidden) raise((now + 1) % lands.length); }, 2600);

  // search by title and sort
  const box = $('.places'), ask = $('.ask'), places = $$('.place'), form = $('.seek'), said = $('[role=status]'), name = p => $('h2', p).textContent;
  const seat = () => {
    const n = getComputedStyle(box).gridTemplateColumns.split(' ').length, on = places.filter(p => !p.hidden).sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1), left = on.length % n;
    on.forEach((p, i) => { p.classList.toggle('low', i % n % 2 === 1); p.style.gridColumn = n === 2 && left && i === on.length - 1 ? '1/-1' : ''; });
    const span = n === 2 || !left ? n : n - left; ask.style.gridColumn = 'span ' + span; ask.classList.toggle('one', span === 1);
  };
  const draw = () => {
    const q = form.q.value.trim().toLowerCase(), dir = form.sort.value === 'za' ? -1 : 1;
    places.sort((a, b) => dir * name(a).localeCompare(name(b))).forEach(p => { p.hidden = !name(p).toLowerCase().includes(q); box.insertBefore(p, ask); });
    said.textContent = q ? places.filter(p => !p.hidden).map(name).join(', ') : ''; seat();
  };
  form.q.addEventListener('input', draw); form.sort.addEventListener('change', draw);
  form.addEventListener('submit', e => { e.preventDefault(); draw(); form.q.blur(); scrollTo({ top: form.getBoundingClientRect().top + scrollY - 96, behavior: calm ? 'auto' : 'smooth' }); });
  form.q.value = new URLSearchParams(location.search).get('q') || ''; draw(); addEventListener('resize', seat);

  // a card first shows its country, then the photograph opens out of it
  const open = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { open.unobserve(e.target); setTimeout(() => e.target.classList.add('in'), calm ? 0 : 260 + i * 130); }), { threshold: .3 });
  places.forEach(p => open.observe(p));

  // the balloon climbs while the section passes
  const dawn = $('.dawn'), air = $('.d-air');
  const fly = () => { const r = dawn.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; const k = calm ? .5 : Math.max(0, Math.min(1, (innerHeight - r.top) / (r.height + innerHeight * .2))), room = innerWidth > 940 ? Math.max(0, r.height - air.offsetHeight - innerWidth * .09 - 110) : innerWidth * (innerWidth > 760 ? .08 : .16); air.style.transform = `translate(${Math.sin(k * 5) * 12}px,${-room * k}px) rotate(${Math.sin(k * 7) * 1.2}deg)`; };
  fly(); addEventListener('scroll', fly, { passive: true }); addEventListener('resize', fly);
})();
