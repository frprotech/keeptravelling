// The card is checked, posted into the box, and a thank you takes its place.
// DEMO: no mail server is connected yet. Put the real request inside send() and let it throw when it fails
(() => {
  const form = document.querySelector('.c-in'); if (!form) return;
  const card = document.querySelector('.card'), slot = document.querySelector('.m-slot'), ok = document.querySelector('.c-ok'), go = form.querySelector('[type=submit]');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, all = [...form.querySelectorAll('input,textarea')];
  const send = async data => { /* await fetch('…', { method: 'POST', body: data }) */ };
  const fault = f => { const v = f.validity;
    if (v.valueMissing || !f.value.trim()) return 'Please fill this in.';
    if (f.type === 'email' && (v.typeMismatch || !/^\S+@\S+\.\S{2,}$/.test(f.value.trim()))) return 'Please check this email address.';
    if (f.type === 'tel' && (v.patternMismatch || f.value.replace(/\D/g, '').length < 6)) return 'Please check this phone number.';
    return ''; };
  const show = f => { const m = fault(f); document.getElementById('e-' + f.name).textContent = m; m ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid'); return !m; };
  all.forEach(f => { f.addEventListener('blur', () => f.value && show(f)); f.addEventListener('input', () => f.hasAttribute('aria-invalid') && show(f)); });

  const post = async () => { // the card shrinks towards the slot and slips in
    const c = card.getBoundingClientRect(), s = slot.getBoundingClientRect();
    if (calm || !card.animate || s.top < 70 || s.bottom > innerHeight) return;
    const x = s.left + s.width / 2 - (c.left + c.width / 2), y = s.top + s.height / 2 - (c.top + c.height / 2), k = s.width * .86 / c.width;
    await card.animate([{ transform: 'none' }, { transform: `translate(${x}px,${y + 46}px) scale(${k})`, offset: .72, easing: 'ease-in' }, { transform: `translate(${x}px,${y}px) scale(${k},${k * .04})`, opacity: 1, offset: .98 }, { transform: `translate(${x}px,${y}px) scale(${k},0)`, opacity: 0 }], { duration: 1000, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }).finished.catch(() => {});
  };
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (go.disabled) return;
    const bad = all.filter(f => !show(f)); if (bad.length) return bad[0].focus();
    const name = form.elements.first.value.trim(); go.disabled = true;
    try { await send(new FormData(form)); } catch { go.disabled = false; return; }
    await post();
    ok.querySelector('.c-ty span').textContent = `, ${name}`; card.classList.add('done'); ok.hidden = false; form.reset(); go.disabled = false;
    card.getAnimations?.().forEach(a => a.cancel()); if (!calm) card.animate?.([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.2,.75,.2,1)' });
    ok.focus({ preventScroll: true }); const r = ok.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight) ok.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  });
  ok.querySelector('button').onclick = () => { ok.hidden = true; card.classList.remove('done'); all[0].focus(); };
})();
