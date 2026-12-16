// About Us: the papers tidy themselves, the marker runs over the answer, the prints are laid down
(() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; if (calm || !document.querySelector('.ab-desk')) return;
  const run = [];
  const add = (sel, at) => { const el = document.querySelector(sel); if (el) run.push({ el, at, p: -1 }); };
  add('.ab-desk', r => -r.top / (r.height - innerHeight));
  add('.ab-say', r => (innerHeight * .7 - r.top) / (innerHeight * .34));
  let raf = 0;
  const step = () => { raf = 0; let more = false;
    for (const s of run) { const to = Math.min(1, Math.max(0, s.at(s.el.getBoundingClientRect())));
      s.p = s.p < 0 ? to : s.p + (to - s.p) * .16; if (Math.abs(to - s.p) < .0006) s.p = to; else more = true;
      s.el.style.setProperty('--p', s.p.toFixed(4)); }
    if (more) raf = requestAnimationFrame(step); };
  const go = () => { raf ||= requestAnimationFrame(step); };
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); step();

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -14% 0px' });
  document.querySelectorAll('.ab-ph:not(.ab-jz),.ab-calm .ab-l').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); io.observe(el); } });
})();
