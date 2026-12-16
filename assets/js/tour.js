// Single tour: section nav, packing ticks, the client's Google map
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // which part are we in
  const tabs = $$('.t1-nav a[href^="#"]').map(a => [a, $(a.getAttribute('href'))]).filter(t => t[1]);
  const where = () => { let on = null; tabs.forEach(t => { if (t[1].getBoundingClientRect().top < innerHeight * .5) on = t; }); tabs.forEach(t => { t[0].classList.toggle('on', t === on); t === on ? t[0].setAttribute('aria-current', 'true') : t[0].removeAttribute('aria-current'); }); };

  // the spread comes in quietly, like the sections main.js looks after
  if (!calm && window.IntersectionObserver) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.t1-over article>*').forEach(b => { if (b.getBoundingClientRect().top > innerHeight) { b.classList.add('rv'); io.observe(b); } }); }

  // ticks are drawn when a sheet comes into view
  $$('.t1-sheet').forEach(s => { $$('i', s).forEach((i, n) => i.style.setProperty('--i', Math.min(n, 14)));
    if (calm || !window.IntersectionObserver) return; s.classList.add('rest');
    new IntersectionObserver((e, o) => e[0].isIntersecting && (s.classList.remove('rest'), o.disconnect()), { rootMargin: '0px 0px -22% 0px' }).observe(s); });

  addEventListener('scroll', where, { passive: true }); addEventListener('resize', where); where();

  // the Google map comes when you get near. It only takes the finger or the wheel after a click, so the page never gets stuck on it
  $$('.t1-frame').forEach(f => {
    const load = () => { if ($('iframe', f)) return; const i = document.createElement('iframe'); i.src = f.dataset.src; i.title = f.dataset.title; i.allowFullscreen = true; f.append(i); };
    if (window.IntersectionObserver) new IntersectionObserver((e, o) => e[0].isIntersecting && (load(), o.disconnect()), { rootMargin: '600px' }).observe(f); else load();
    f.onclick = () => { load(); f.classList.add('use'); }; f.onmouseleave = () => f.classList.remove('use');
  });
})();
