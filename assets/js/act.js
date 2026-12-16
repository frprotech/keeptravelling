// One activity: step through the sightings. The far world is the same picture, drawn tiny and left out of focus.
(() => {
  const view = document.querySelector('[data-view]'); if (!view) return;
  const hero = view.parentNode, ph = [...view.querySelectorAll('.a1-p')], far = hero.querySelector('.a1-far'), g = far.getContext('2d');
  const wheel = view.querySelector('.a1-wheel'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let at = 0, turn = 0, auto = !still && ph.length > 1, seen = true, over = false;

  const paint = (im, a = 1) => { // cover the small canvas, the browser's own enlarging does the rest
    const W = far.width, H = far.height, k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    g.globalAlpha = a; g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  };
  const ready = im => im.complete && im.naturalWidth ? Promise.resolve() : new Promise(r => { im.onload = im.onerror = r; });
  ready(ph[0]).then(() => ph[0].naturalWidth && paint(ph[0]));

  const go = (d, spin = true) => {
    const from = ph[at]; at = (at + d + ph.length) % ph.length; const to = ph[at], mine = at;
    to.loading = 'eager';
    ph.forEach(p => p.classList.remove('turn', 'out', 'on')); from.classList.add('on');
    if (wheel && spin) wheel.style.setProperty('--t', (turn += d * 95) + 'deg');
    ready(to).then(() => {
      if (mine !== at) return;
      from.classList.replace('on', 'out'); to.classList.add('on'); if (!still) to.classList.add('turn');
      ph.forEach((p, i) => p.setAttribute('aria-hidden', i !== at));
      if (!to.naturalWidth) return;
      if (still) return paint(to);
      let n = 0; (function mix() { if (mine === at && n++ < 46) { paint(to, n < 46 ? .1 : 1); requestAnimationFrame(mix); } })();
    });
  };
  ph.forEach((p, i) => p.setAttribute('aria-hidden', i !== 0));
  if (ph.length < 2) return;
  const user = (d, s) => { auto = false; go(d, s); };
  hero.querySelectorAll('.a1-go .arw').forEach(b => b.addEventListener('click', () => user(+b.dataset.dir)));
  hero.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') user(-1); if (e.key === 'ArrowRight') user(1); });

  // by itself until somebody takes over
  new IntersectionObserver(es => { seen = es[0].isIntersecting; }, { threshold: .5 }).observe(hero);
  hero.addEventListener('pointerenter', () => { over = true; }); hero.addEventListener('pointerleave', () => { over = false; });
  setInterval(() => { if (auto && seen && !over && !document.hidden && !hero.contains(document.activeElement)) go(1); }, 5200);

  // swipe the glass, or turn the wheel by hand
  let x0 = null;
  view.addEventListener('pointerdown', e => { if (!wheel || !wheel.contains(e.target)) x0 = e.clientX; });
  addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) user(d < 0 ? 1 : -1); });
  addEventListener('pointercancel', () => { x0 = null; });
  view.addEventListener('dragstart', e => e.preventDefault());
  if (wheel) {
    let a0 = null, sum = 0, moved = 0;
    const ang = e => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 57.2958; };
    wheel.addEventListener('pointerdown', e => { a0 = ang(e); sum = moved = 0; wheel.setPointerCapture(e.pointerId); wheel.classList.add('drag'); });
    wheel.addEventListener('pointermove', e => {
      if (a0 === null) return; let a = ang(e), d = a - a0; if (d > 180) d -= 360; if (d < -180) d += 360; a0 = a; sum += d; moved += Math.abs(d);
      wheel.style.setProperty('--t', (turn += d) + 'deg'); if (Math.abs(sum) > 70) { user(sum > 0 ? 1 : -1, false); sum = 0; }
    });
    const end = () => { if (a0 === null) return; a0 = null; wheel.classList.remove('drag'); if (moved < 6) user(1); };
    wheel.addEventListener('pointerup', end); wheel.addEventListener('pointercancel', end);
  }

  // hand-held: the glass drifts towards the pointer, the world inside it the other way
  if (still || !matchMedia('(hover:hover) and (min-width:941px)').matches) return;
  const inner = view.querySelector('.a1-ph'); let tx = 0, ty = 0, x = 0, y = 0, run = false;
  const tick = () => {
    x += (tx - x) * .07; y += (ty - y) * .07;
    view.style.transform = `translate(${x * 16}px,${y * 10}px) rotate(${x * .6}deg)`; inner.style.transform = `translate(${-x * 1.9}%,${-y * 1.9}%)`;
    if (Math.abs(tx - x) + Math.abs(ty - y) > .002) requestAnimationFrame(tick); else run = false;
  };
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; if (!run) { run = true; requestAnimationFrame(tick); } });
})();
