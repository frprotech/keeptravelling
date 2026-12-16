// Podcast page: one radio, one sound. The dial, the rows, the faces and the little player at the foot all drive the same audio
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, PER = 12;
  const E = JSON.parse($('#eps').textContent), N = E.length - 1, audio = new Audio(); audio.preload = 'none';
  const clock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
  const glass = $('.air .glass'), knobR = $('.k-r'), knobL = $('.k-l'), deck = $('.deck'), air = $('.air'), where = {};
  let cur = 0, loaded = -1, away = false, shut = true;

  // ---- the sound
  const load = (n, at) => {
    if (loaded >= 0 && loaded !== n && loaded < E.length) where[loaded] = audio.currentTime;
    if (loaded !== n) { audio.src = E[n][1]; loaded = n; at ??= where[n] || 0; if (at) audio.currentTime = at; } else if (at != null) audio.currentTime = at;
  };
  const start = (n, at) => { cur = n; shut = false; $$('iframe', $('.gst')).forEach(f => f.remove()); $$('.gst .on').forEach(b => b.classList.remove('on')); load(n, at); audio.play().catch(() => {}); tune(n); paint(); };
  const toggle = n => { if (loaded === n && !audio.paused) audio.pause(); else start(n); };
  const long = () => isFinite(audio.duration) && audio.duration ? audio.duration : E[cur][2];
  const paint = () => {
    const on = !audio.paused && loaded === cur, wait = on && audio.readyState < 3;
    $$('[data-play]').forEach(b => { const me = +b.dataset.play === cur && on; b.classList.toggle('on', me); b.classList.toggle('wait', me && wait); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/^(Play|Pause)/, me ? 'Pause' : 'Play')); });
    $$('[data-main]').forEach(b => { b.classList.toggle('on', on); b.classList.toggle('wait', wait); b.setAttribute('aria-label', (on ? 'Pause: ' : 'Play: ') + E[cur][0]); });
    $$('.epi').forEach(r => r.classList.toggle('live', +r.dataset.n === cur && loaded === cur));
    knobL.style.setProperty('--turn', on ? '64deg' : '0deg'); $('p', deck).textContent = E[cur][0]; time(); dock();
  };
  const time = () => {
    const p = loaded === cur ? audio.currentTime / long() : 0;
    $$('.scale').forEach(s => { const me = s.dataset.scale === 'now' || +s.dataset.scale === cur && loaded === cur, i = $('input', s); if (i.matches('.drag')) return; s.classList.toggle('live', me && loaded === cur); s.style.setProperty('--p', me ? p : 0); i.value = me ? p * 1000 : 0;
      const c = $('.e-c', s.parentNode); c.textContent = me && audio.currentTime ? '-' + clock(long() - audio.currentTime) : clock(s.dataset.scale === 'now' ? E[cur][2] : c.dataset.t); });
  };
  let beat = 0; audio.addEventListener('timeupdate', () => { if (performance.now() - beat > 240) { beat = performance.now(); time(); } });
  ['play', 'pause', 'playing', 'waiting', 'loadedmetadata', 'seeked'].forEach(n => audio.addEventListener(n, paint));
  audio.addEventListener('ended', () => { where[cur] = 0; audio.currentTime = 0; paint(); });
  $$('[data-play]').forEach(b => b.onclick = () => toggle(+b.dataset.play)); $$('[data-main]').forEach(b => b.onclick = () => toggle(cur));
  $$('.scale').forEach(s => { const i = $('input', s); i.addEventListener('input', () => { i.classList.add('drag'); s.classList.add('live'); s.style.setProperty('--p', i.value / 1000); });
    i.addEventListener('change', () => { i.classList.remove('drag'); const n = s.dataset.scale === 'now' ? cur : +s.dataset.scale; start(n, i.value / 1000 * (n === cur && loaded === n ? long() : E[n][2])); }); });

  // ---- the little player comes up once the radio has left the screen
  const dock = () => { deck.hidden = shut || !away; };
  new IntersectionObserver(es => { away = !es[0].isIntersecting; dock(); }, { rootMargin: '-90px 0px 0px' }).observe(air);
  $('.d-x', deck).onclick = () => { audio.pause(); shut = true; dock(); };

  // ---- static between stations, only while a hand is on the dial
  let ac, hiss; const noise = v => { if (calm) return; try {
    if (!ac) { if (!v) return; ac = new (window.AudioContext || webkitAudioContext)(); const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (.6 + .4 * Math.sin(i / 900)); const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = .5; hiss = ac.createGain(); hiss.gain.value = 0; s.connect(f).connect(hiss).connect(ac.destination); s.start(); }
    if (v) ac.resume(); hiss.gain.setTargetAtTime(v, ac.currentTime, .05); } catch { } };

  // ---- the dial: oldest episode on the left, newest on the right
  const marks = (b, n, every, label) => { let h = ''; for (let i = 0; i < n; i++) { const m = (i + 1) % every === 0; h += `<i style="left:${i / (n - 1) * 100}%"${m ? ' class="m"' : ''}></i>`; if (m && label) h += `<b style="left:${i / (n - 1) * 100}%">${i + 1}</b>`; } b.innerHTML = h; };
  marks($('.band', glass), N, 10, true);
  const tune = n => { if (n >= N) return; const at = (N - 1 - n) / (N - 1), m = E[n][0].match(/^((?:Season \d+ )?Episode \d+)\s*:\s*(.+)$/);
    glass.style.setProperty('--at', at); knobR.style.setProperty('--turn', at * 900 + 'deg'); $('.now b', glass).textContent = m ? m[1] : ''; $('.now span', glass).textContent = m ? m[2] : E[n][0]; pass(); glass.setAttribute('aria-valuenow', N - n); glass.setAttribute('aria-valuetext', E[n][0]); };
  // a title too long for the glass slides along it
  const pass = () => { const s = $('.now span', glass); s.style.setProperty('--run', 0); s.style.animation = 'none'; s.offsetWidth; s.style.setProperty('--run', Math.max(0, s.scrollWidth - s.parentNode.clientWidth + 8)); s.style.animation = ''; }; document.fonts?.ready.then(() => pass()); addEventListener('resize', () => pass());
  let was = null; // was it playing when the hand came down
  const grab = () => { if (was != null) return; was = !audio.paused; glass.classList.add('hold'); if (was) audio.pause(); };
  const turn = n => { n = Math.max(0, Math.min(N - 1, n)); if (n === cur) return; cur = n; tune(n); noise(.035); clearTimeout(turn.t); turn.t = setTimeout(() => noise(0), 160); };
  const release = () => { if (was == null) return; noise(0); glass.classList.remove('hold'); const go = was; was = null; if (go) start(cur); else paint(); };
  const drag = (el, map) => { let s = null; el.addEventListener('pointerdown', e => { if (e.button) return; s = { x: e.clientX, y: e.clientY, n: cur > N - 1 ? 0 : cur, a: null }; el.setPointerCapture(e.pointerId); grab(); map(e, s); e.preventDefault(); el.focus?.({ preventScroll: true }); });
    el.addEventListener('pointermove', e => s && map(e, s)); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => el.addEventListener(k, () => { if (s) { s = null; release(); } })); };
  drag(glass, e => { const r = glass.getBoundingClientRect(); turn(N - 1 - Math.round(((e.clientX - r.left) / r.width - .045) / .91 * (N - 1))); });
  // a knob is turned around its own middle, about two and a half turns from end to end
  drag(knobR, (e, s) => { const r = knobR.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; if (s.a != null) { let d = a - s.a; d = (d + 540) % 360 - 180; s.sum = (s.sum || 0) + d; turn(s.n - Math.round(s.sum / 900 * (N - 1))); } s.a = a; });
  glass.addEventListener('keydown', e => { const k = { ArrowRight: -1, ArrowUp: -1, ArrowLeft: 1, ArrowDown: 1, PageUp: -10, PageDown: 10 }[e.key], n = e.key === 'Home' ? N - 1 : e.key === 'End' ? 0 : k ? (cur > N - 1 ? 0 : cur) + k : null;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return toggle(cur); } if (n == null) return; e.preventDefault(); grab(); turn(n); clearTimeout(drag.t); drag.t = setTimeout(release, 450); });

  // ---- the words in the paragraph move the radio from one place to the next
  const words = $$('.fnd-t button'), shots = $$('.rig2 img'), g2 = $('.g2'); let wi = 0, timer = 0; marks($('.band', g2), 41, 10);
  const go = i => { if (i === wi && g2.dataset.up) return; g2.dataset.up = 1; shots.forEach((s, k) => { s.classList.toggle('was', k === wi && i !== wi); s.classList.toggle('on', k === i); s.loading = 'eager'; }); wi = i; words.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); g2.style.setProperty('--at', i / 4); g2.classList.toggle('lft', i > 2); $('.now span', g2).textContent = words[i].textContent; };
  go(0); const stop = () => { clearInterval(timer); timer = -1; };
  words.forEach((b, i) => { b.onclick = () => { stop(); go(i); }; b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { stop(); go(i); } }); });
  if (!calm) new IntersectionObserver(es => { if (timer === -1) return; clearInterval(timer); timer = es[0].isIntersecting ? setInterval(() => go((wi + 1) % 5), 3400) : 0; }, { threshold: .4 }).observe($('.fnd-p'));

  // ---- the guests drift past and rest under the cursor
  const strip = $('.f-t'), box = $('.faces'); if (!calm) { $$('.face').forEach(f => { const c = f.cloneNode(true); c.tabIndex = -1; c.setAttribute('aria-hidden', 'true'); c.onclick = f.onclick; strip.append(c); }); let x = 0, hold = false, seen = false, last = 0, from = null, moved = 0;
    const step = t => { const dt = Math.min(40, t - last); last = t; if (!hold && from == null) x -= dt * .032; const w = strip.scrollWidth / 2; x = ((x % w) - w) % w; strip.style.transform = `translate3d(${x}px,0,0)`; if (seen) requestAnimationFrame(step); };
    new IntersectionObserver(es => { const s = es[0].isIntersecting; if (s && !seen) { seen = true; last = performance.now(); requestAnimationFrame(step); } else if (!s) seen = false; }).observe(box);
    box.addEventListener('pointerenter', e => hold = e.pointerType === 'mouse'); box.addEventListener('pointerleave', () => hold = false); box.addEventListener('focusin', e => { hold = true; const f = e.target.getBoundingClientRect(); if (f.right > innerWidth || f.left < 0) x -= f.left - 60; box.scrollLeft = 0; }); box.addEventListener('focusout', () => hold = false);
    box.style.touchAction = 'pan-y'; box.addEventListener('pointerdown', e => { from = e.clientX; moved = 0; }); addEventListener('pointermove', e => { if (from == null) return; x += e.clientX - from; moved += Math.abs(e.clientX - from); from = e.clientX; }); ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => from = null));
    box.addEventListener('click', e => { if (moved > 8) { e.stopPropagation(); e.preventDefault(); } }, true); box.addEventListener('dragstart', e => e.preventDefault()); }

  // ---- interview clips open upright, the way they were filmed. The two guest shows load only when asked for
  const phone = $('.phone'), slot = $('div', phone);
  $$('.clip').forEach(b => b.onclick = () => { audio.pause(); const v = b.dataset.clip, f = document.createElement('iframe'); f.src = v.startsWith('http') ? v : `https://www.youtube-nocookie.com/embed/${v}?autoplay=1&playsinline=1&rel=0`; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label'); slot.replaceChildren(f); phone.setAttribute('aria-label', f.title); phone.showModal(); });
  phone.addEventListener('close', () => slot.replaceChildren()); $('.q-x', phone).onclick = () => phone.close(); phone.addEventListener('click', e => e.target === phone && phone.close());
  $$('[data-frame]').forEach(b => b.onclick = () => { const a = b.parentNode, old = $('iframe', a); $$('.gst iframe').forEach(f => f.remove()); $$('.gst .on').forEach(x => x.classList.remove('on')); if (old) return; audio.pause(); const f = document.createElement('iframe'); f.src = b.dataset.frame; f.height = b.dataset.h; f.title = $('h2', a).textContent; f.allow = 'autoplay; encrypted-media; clipboard-write'; a.append(f); b.classList.add('on'); });

  // ---- find an episode
  const form = $('.guide .seek'), q = form.q, sort = form.sort, list = $('.epis'), rows = $$('.epi'), pages = $('.pages'), said = $('.guide [role=status]'), sec = $('#list'); let page = 0;
  const name = r => E[r.dataset.n][0], by = { new: (a, b) => a.dataset.n - b.dataset.n, old: (a, b) => b.dataset.n - a.dataset.n, az: (a, b) => name(a).localeCompare(name(b), 'en', { numeric: true }), za: (a, b) => name(b).localeCompare(name(a), 'en', { numeric: true }), idn: (a, b) => b.dataset.i - a.dataset.i, ido: (a, b) => a.dataset.i - b.dataset.i };
  const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘]/g, "'").toLowerCase();
  const draw = () => { const w = plain(q.value.trim()).split(/\s+/).filter(Boolean), all = rows.filter(r => { const t = plain(name(r)); return w.every(x => t.includes(x)); }).sort(by[sort.value] || by.new), end = Math.max(0, Math.ceil(all.length / PER) - 1); page = Math.max(0, Math.min(page, end));
    rows.forEach(r => r.hidden = true); const show = all.slice(page * PER, page * PER + PER); show.forEach(r => r.hidden = false); list.prepend(...show);
    pages.hidden = !end; $$('button', pages).forEach((b, i) => { b.hidden = i > end; b.classList.toggle('on', i === page); i === page ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
    let none = $('.none', sec); if (!all.length && !none) { none = document.createElement('p'); none.className = 'none'; none.textContent = 'No episodes found.'; list.after(none); } else if (all.length) none?.remove(); said.textContent = all.length ? show.map(name).join(', ') : 'No episodes found.';
    const u = new URLSearchParams(); if (q.value.trim()) u.set('q', q.value.trim()); if (sort.value !== 'new') u.set('sort', sort.value); if (page) u.set('pg', page + 1); try { history.replaceState(null, '', location.pathname + (u.size ? '?' + u : '') + location.hash); } catch { } };
  const rise = () => scrollTo({ top: sec.getBoundingClientRect().top + scrollY - 60, behavior: calm ? 'auto' : 'smooth' });
  let t; q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { page = 0; draw(); }, 160); }); sort.addEventListener('change', () => { page = 0; draw(); }); form.addEventListener('submit', e => { e.preventDefault(); page = 0; draw(); rise(); });
  $$('button', pages).forEach((b, i) => b.onclick = () => { page = i; draw(); rise(); });
  const u = new URLSearchParams(location.search); q.value = u.get('q') || ''; sort.value = by[u.get('sort')] ? u.get('sort') : 'new'; page = (parseInt(u.get('pg')) || 1) - 1; draw();

  const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach(e => { e.target.classList.add('in'); io.unobserve(e.target); }), { threshold: .35 }); $$('.why,.win').forEach(x => io.observe(x));
  tune(0); paint();
})();
