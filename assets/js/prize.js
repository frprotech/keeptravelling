// 1. The trunk breathes: it lifts the ticket to you on load and leans a little towards the pointer.
//    The photo is drawn in thin columns, each moved up or down; the head (right of BEND) never moves
(() => {
  const box = document.querySelector('.pz-el'); if (!box || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const img = box.querySelector('img'), cv = box.querySelector('canvas'), go = box.querySelector('.pz-go'), BEND = 1090 / 2463, STEP = 2;
  const g = cv.getContext('2d'), src = document.createElement('canvas'), sg = src.getContext('2d');
  let w = 0, h = 0, edge = 0, y = 1, v = 0, to = 0, raf = 0, last = 0, seen = true; // y: how far the ticket hangs, 1 = 5% of the picture's height
  const draw = () => {
    g.clearRect(0, 0, edge, h); const amp = h * .05 * y;
    for (let x = 0; x < edge; x += STEP) { const k = 1 - x / edge; g.drawImage(src, x, 0, STEP, h, x, amp * k * k, STEP, h); }
    const k = 1 - .085 / BEND, b = box.offsetHeight * .05 * y;
    go.style.setProperty('--y', b * k * k + 'px'); go.style.setProperty('--a', -Math.atan(2 * b * k / (box.offsetWidth * BEND)) + 'rad');
  };
  const size = () => {
    const r = Math.min(devicePixelRatio || 1, 2), W = Math.min(Math.round(box.offsetWidth * r), 2463); if (!W || W === w) return;
    w = W; h = Math.round(W * 1312 / 2463); edge = Math.round(w * BEND / STEP) * STEP; cv.width = src.width = w; cv.height = src.height = h;
    sg.imageSmoothingQuality = 'high'; sg.drawImage(img, 0, 0, w, h); g.drawImage(src, 0, 0); draw();
  };
  const tick = t => {
    const dt = Math.min((t - last) / 1000, .032); last = t; v += ((to - y) * 26 - v * 4.4) * dt; y += v * dt; draw();
    raf = seen && (Math.abs(v) > .002 || Math.abs(to - y) > .002) ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const start = () => { size(); cv.hidden = false; box.classList.add('on'); wake(); addEventListener('resize', size);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(box);
    if (matchMedia('(hover:hover)').matches) box.parentNode.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); to = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height * .4) / r.height * 1.7)) * .55; wake(); }); };
  (img.decode ? img.decode() : Promise.resolve()).then(start, () => {});
})();

// 2. The ticket is checked, its answers are torn off along the holes, and a thank you takes their place.
// DEMO: no mail service is connected yet. Put the real request inside send() and let it throw when it fails
(() => {
  const form = document.querySelector('.pz-bd form'); if (!form) return;
  const tk = document.querySelector('.pz-t'), st = tk.querySelector('.pz-st'), bd = tk.querySelector('.pz-bd'), ok = tk.querySelector('.pz-ok'), go = form.querySelector('[type=submit]');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, all = [...form.querySelectorAll('input')], area = form.querySelector('textarea');
  const send = async data => { /* await fetch('…', { method: 'POST', body: data }) */ };
  const fault = f => { const s = f.value.trim();
    if (!s) return f.dataset.m;
    if (f.type === 'email' && (f.validity.typeMismatch || !/^\S+@\S+\.\S{2,}$/.test(s))) return 'Please check this email address.';
    if (f.type === 'tel' && (!/^[-0-9()#&+*=. ]+$/.test(s) || s.replace(/\D/g, '').length < 6)) return 'Please check this phone number.';
    return ''; };
  const show = f => { const m = fault(f); document.getElementById('pe-' + f.name).textContent = m; m ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid'); return !m; };
  all.forEach(f => { f.addEventListener('blur', () => f.value && show(f)); f.addEventListener('input', () => f.hasAttribute('aria-invalid') && show(f)); });
  const grow = () => { area.style.height = ''; if (area.scrollHeight > area.clientHeight) area.style.height = area.scrollHeight + 2 + 'px'; };
  area.addEventListener('input', grow);

  const tear = async () => { if (calm || !bd.animate) return;
    const tall = bd.offsetTop > 40, o = { fill: 'forwards' }; bd.style.transformOrigin = tall ? '100% 0' : '0 100%';
    st.animate([{ transform: 'none' }, { transform: `rotate(${tall ? .6 : -1.2}deg)`, offset: .45 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' });
    await bd.animate(tall
      ? [{ transform: 'none' }, { transform: 'rotate(-3deg)', opacity: 1, offset: .5, easing: 'ease-in' }, { transform: 'translate(8vw,120px) rotate(5deg)', opacity: 0 }]
      : [{ transform: 'none' }, { transform: 'rotate(3.5deg)', opacity: 1, offset: .5, easing: 'ease-in' }, { transform: 'translate(22vw,60px) rotate(13deg)', opacity: 0 }], { duration: 1150, easing: 'cubic-bezier(.5,0,.3,1)', ...o }).finished.catch(() => {}); };
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (go.disabled) return;
    const bad = all.filter(f => !show(f)); if (bad.length) return bad[0].focus();
    const name = form.elements.first.value.trim(); go.disabled = true;
    try { await send(new FormData(form)); } catch { go.disabled = false; return; }
    await tear();
    ok.querySelector('.pz-ty span').textContent = `, ${name}`; tk.classList.add('done'); ok.hidden = false; form.reset(); grow(); go.disabled = false;
    bd.getAnimations?.().forEach(a => a.cancel()); if (!calm) ok.animate?.([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.2,.75,.2,1)' });
    ok.focus({ preventScroll: true }); const r = ok.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight) ok.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  });
  ok.querySelector('button').onclick = () => { ok.hidden = true; tk.classList.remove('done');
    if (!calm) bd.animate?.([{ opacity: 0, transform: 'translateY(40px) rotate(2deg)' }, { opacity: 1, transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.2,.75,.2,1)' }); all[0].focus(); };
})();
