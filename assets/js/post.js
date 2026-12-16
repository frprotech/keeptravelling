// Blog post: writes the list of contents from the H2 headings of the article and marks the one being read
(() => {
  const text = document.querySelector('.p1 .entry-content'), side = document.querySelector('.p1-b aside'); if (!text || !side) return;
  const heads = [...text.querySelectorAll('h2')]; if (heads.length < 3) return;
  const used = new Set([...document.querySelectorAll('[id]')].map(e => e.id));
  const name = t => { const b = t.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'part'; let i = b, n = 2; while (used.has(i)) i = `${b}-${n++}`; used.add(i); return i; };
  const box = document.createElement('details'), list = document.createElement('ol'); box.className = 'p1-toc';
  box.append(Object.assign(document.createElement('summary'), { textContent: 'Contents' }), list);
  const links = heads.map(h => { h.id ||= name(h.textContent); const a = document.createElement('a'), li = document.createElement('li'); a.href = '#' + h.id; a.textContent = h.textContent; li.append(a); list.append(li); return a; });
  const wide = matchMedia('(min-width:1181px)'), fold = () => { box.open = wide.matches; };
  fold(); wide.addEventListener('change', fold); list.addEventListener('click', e => { if (e.target.closest('a') && !wide.matches) box.open = false; });
  const nav = document.createElement('nav'); nav.setAttribute('aria-label', 'Contents'); nav.style.height = '100%'; nav.append(box); side.append(nav);
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();

  let now = -2, raf = 0;
  const mark = () => { raf = 0; let k = -1; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .42) k = i; });
    if (k === now) return; now = k;
    links.forEach((a, i) => { a.classList.toggle('on', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
      if (i === k && wide.matches && box.scrollHeight > box.clientHeight + 2) box.scrollTo({ top: a.offsetTop - box.clientHeight / 2, behavior: 'smooth' }); }); };
  mark(); addEventListener('scroll', () => { raf ||= requestAnimationFrame(mark); }, { passive: true });
})();
