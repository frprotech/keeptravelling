// One podcast episode: the whole video and the social videos load only when asked for
document.querySelectorAll('.ep-wide').forEach(b => b.addEventListener('click', () => {
  if (b.classList.contains('on')) return;
  const f = document.createElement('iframe'); f.src = b.dataset.clip; f.title = b.getAttribute('aria-label').replace('Play: ', '');
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
  document.querySelector('.ep-play')?.pause(); b.classList.add('on'); b.append(f);
}));

// a social video opens in a small window of its own
document.querySelectorAll('button.ep-reel').forEach(b => b.addEventListener('click', () => {
  document.querySelector('.ep-play')?.pause();
  const d = document.createElement('dialog'), f = document.createElement('iframe'); d.className = 'ep-dlg'; d.dataset.on = b.dataset.on; d.setAttribute('aria-label', b.getAttribute('aria-label').replace('Play: ', ''));
  d.innerHTML = '<button type="button" aria-label="Close" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><a target="_blank" rel="noopener"></a>';
  d.querySelector('a').href = b.dataset.post; d.querySelector('a').textContent = 'Watch on ' + b.dataset.on;
  f.src = b.dataset.clip; f.title = d.getAttribute('aria-label'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; d.append(f);
  d.addEventListener('click', e => (e.target === d || e.target.closest('button')) && d.close()); d.addEventListener('close', () => { d.remove(); b.focus(); });
  const c = b.querySelector('img'); if (c) d.style.background = `url("${c.src}") center/cover`; // the cover stands there while the player loads
  document.body.append(d); d.showModal();
}));

// Four tabs: FAQs, Social Media Videos, Blog, Show Notes. Without this script they simply stand one under the other
(() => {
  const tabs = [...document.querySelectorAll('.ep-tabs a')], pans = tabs.map(t => document.querySelector(t.hash)), bar = tabs[0]?.parentNode; if (!bar) return;
  bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', document.querySelector('h1').textContent);
  tabs.forEach((t, i) => { t.id = 'tab-' + t.hash.slice(1); t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', pans[i].id); pans[i].setAttribute('role', 'tabpanel'); pans[i].setAttribute('aria-labelledby', t.id); });
  const open = n => tabs.forEach((t, i) => { const on = i === n; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; pans[i].hidden = !on; if (!on) pans[i].querySelectorAll('.ep-v.on').forEach(v => { v.classList.remove('on'); v.querySelector('iframe')?.remove(); }); });
  // a long tab may be scrolled far down: the next one starts at its top
  const top = () => { const y = document.querySelector('.ep-in').getBoundingClientRect().top + scrollY - 110; if (scrollY > y) scrollTo({ top: y }); };
  tabs.forEach((t, i) => t.addEventListener('click', e => { e.preventDefault(); open(i); top(); try { history.replaceState(null, '', t.hash); } catch { } }));
  bar.addEventListener('keydown', e => { const i = tabs.indexOf(document.activeElement), n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (i < 0 || n == null) return; e.preventDefault(); const m = (n + tabs.length) % tabs.length; tabs[m].focus(); open(m); });
  const from = () => tabs.findIndex(t => t.hash === location.hash); open(Math.max(0, from()));
  if (from() >= 0) requestAnimationFrame(() => document.querySelector('.ep-in').scrollIntoView());
  addEventListener('hashchange', () => from() >= 0 && open(from()));
})();
