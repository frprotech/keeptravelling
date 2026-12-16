// Destination page: the tabs know where you are
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const tabs = $$('.d1-nav a:not(.btn)'), aims = tabs.map(a => document.querySelector(a.hash));
  const read = () => {
    const at = aims.reduce((n, a, i) => a && a.getBoundingClientRect().top < innerHeight * .6 ? i : n, 0);
    tabs.forEach((t, i) => { t.classList.toggle('on', i === at); i === at ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read();
  // below the fold things come in as you reach them
  const rv = $$('.d1 .rv'); if (calm) rv.forEach(e => e.classList.add('in'));
  else { const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { see.unobserve(e.target); e.target.classList.add('in'); } }), { rootMargin: '0px 0px -8% 0px' }); rv.forEach(e => see.observe(e)); }
})();
