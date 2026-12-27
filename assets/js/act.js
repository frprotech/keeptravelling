// One activity: step through the full pictures with the arrows, the keyboard or a swipe
(() => {
  const view = document.querySelector('[data-view]'); if (!view) return;
  const hero = view.parentNode, ph = [...view.querySelectorAll('.a1-p')], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (ph.length < 2) return;
  let at = 0, auto = !still, seen = true, over = false;
  const mark = () => ph.forEach((p, i) => { p.classList.toggle('on', i === at); p.setAttribute('aria-hidden', i !== at); });
  const go = d => {
    at = (at + d + ph.length) % ph.length; const to = ph[at], mine = at, show = () => { if (mine === at) mark(); };
    to.loading = 'eager'; // the old picture stays until the new one is here
    if (to.complete && to.naturalWidth) show(); else to.onload = to.onerror = show;
  };
  mark();
  const user = d => { auto = false; go(d); };
  hero.querySelectorAll('.a1-go .arw').forEach(b => b.addEventListener('click', () => user(+b.dataset.dir)));
  hero.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') user(-1); if (e.key === 'ArrowRight') user(1); });

  // by itself until somebody takes over
  new IntersectionObserver(es => { seen = es[0].isIntersecting; }, { threshold: .5 }).observe(hero);
  hero.addEventListener('pointerenter', () => { over = true; }); hero.addEventListener('pointerleave', () => { over = false; });
  setInterval(() => { if (auto && seen && !over && !document.hidden && !hero.contains(document.activeElement)) go(1); }, 6000);

  let x0 = null;
  hero.addEventListener('pointerdown', e => { if (!e.target.closest('.arw')) x0 = e.clientX; });
  addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) user(d < 0 ? 1 : -1); });
  addEventListener('pointercancel', () => { x0 = null; });
  hero.addEventListener('dragstart', e => e.preventDefault());
})();
