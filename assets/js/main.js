(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // header + hero depth
  const top = $('#top'), word = $('.h-b');
  const onScroll = () => {
    const y = scrollY; top.classList.toggle('solid', y > 60);
    if (!calm && y < innerHeight) { word.style.translate = `-50% ${y * .2}px`; }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // menu
  const burger = $('.burger'), drawer = $('#drawer');
  const menu = open => { drawer.hidden = !open; top.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; };
  burger.onclick = () => menu(drawer.hidden);
  addEventListener('keydown', e => e.key === 'Escape' && !drawer.hidden && menu(false));
  matchMedia('(min-width:941px)').addEventListener('change', e => e.matches && menu(false));

  // tours ride on the rim of a wheel: drag, arrows or keyboard focus
  const wheel = $('.wheel'), cards = $$('.tour'), n = cards.length;
  let at = 0, aim = 0, raf = 0, down = null, moved = 0;
  const seat = () => {
    const small = innerWidth < 761, R = small ? 1700 : 2600, step = (cards[0].offsetWidth + (small ? 12 : 18)) / (R - cards[0].offsetHeight) * 180 / Math.PI;
    cards.forEach((c, i) => { let k = ((i - at) % n + n) % n; if (k > n / 2) k -= n;
      c.style.transform = `rotate(${k * step}deg)`; c.style.zIndex = 9 - Math.round(Math.abs(k)); c.style.visibility = Math.abs(k) > n / 2 - .55 ? 'hidden' : ''; c.classList.toggle('mid', Math.abs(k) < .5); });
  };
  const glide = () => { at += (aim - at) * (calm ? 1 : .11); if (Math.abs(aim - at) < .001) { at = aim; raf = 0; } else raf = requestAnimationFrame(glide); seat(); };
  const turn = v => { aim = v; if (!raf) raf = requestAnimationFrame(glide); };
  seat(); addEventListener('resize', seat);
  $$('.tours .arw').forEach(b => b.onclick = () => turn(Math.round(aim) + +b.dataset.dir));
  wheel.addEventListener('pointerdown', e => { down = { x: e.clientX, at: aim }; moved = 0; });
  addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - down.x; moved = Math.max(moved, Math.abs(d)); if (moved > 5) turn(down.at - d / (cards[0].offsetWidth + 26)); });
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { if (down && moved > 5) { let to = Math.round(aim); if (to === down.at && moved > 36) to += Math.sign(aim - down.at); turn(to); } down = null; }));
  wheel.addEventListener('click', e => { if (moved > 5) e.preventDefault(); }, true);
  cards.forEach((c, i) => c.addEventListener('focus', () => { if (!c.matches(':focus-visible')) return; let k = ((i - aim) % n + n) % n; if (k > n / 2) k -= n; turn(aim + k); wheel.scrollLeft = 0; }));

  // reviews: a deck of cards
  const qs = $$('.quote'); let q = 0;
  const trim = a => { if (a.dataset.open) return; const b = $('.q-body', a), m = $('.q-more', a); b.classList.add('cut'); m.hidden = b.scrollHeight <= b.clientHeight + 4; };
  const deal = i => { qs[q].hidden = true; q = (i + qs.length) % qs.length; qs[q].hidden = false; trim(qs[q]); };
  $$('.q-nav .arw').forEach(b => b.onclick = () => deal(q + +b.dataset.dir));
  $$('.q-more').forEach(b => b.onclick = () => { const a = b.closest('.quote'); a.dataset.open = 1; $('.q-body', a).classList.remove('cut'); b.hidden = true; });
  trim(qs[0]); document.fonts?.ready.then(() => trim(qs[q]));
  // portraits float either side of the deck
  const spots = [[-19, 2, 118], [-25, 44, 88], [-16, 74, 132], [107, 6, 132], [116, 48, 92], [106, 78, 112]];
  $$('.face').forEach((f, i) => { const s = spots[i]; if (!s) return f.remove(); f.style.cssText = `left:${s[0]}%;top:${s[1]}%;width:${s[2]}px;height:${s[2]}px`; f.onclick = () => deal(+f.dataset.i); });

  // destinations: list and map speak to each other
  const map = $('.africa'), tag = $('.snap');
  const light = c => {
    $$('[data-c]').forEach(n => n.classList.toggle('on', n.dataset.c === c));
    const s = c && $(`.ctry[data-c="${c}"]`); if (!s) return tag.classList.remove('on');
    if (map.lastElementChild !== s) map.append(s);
    $('b', tag).textContent = s.dataset.n; $('img', tag).src = `assets/img/country-${c}.webp`;
    tag.classList.add('on');
  };
  // until someone points at the map it tours the continent on its own
  const tourOf = ['kenya', 'botswana', 'south-africa', 'namibia', 'tanzania', 'morocco', 'mozambique', 'zimbabwe']; let ti = 0, auto = 0;
  new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect(); light(tourOf[0]); if (!calm) auto = setInterval(() => light(tourOf[ti = (ti + 1) % tourOf.length]), 3200); }), { threshold: .3 }).observe($('.dest-map'));
  ['pointerover', 'focusin', 'touchstart'].forEach(t => $('.dest').addEventListener(t, e => e.target.closest('[data-c]') && clearInterval(auto), { passive: true }));
  $('.dest').addEventListener('pointerover', e => { const n = e.target.closest('[data-c]'); if (n && e.pointerType === 'mouse') light(n.dataset.c); });
  $('.dest').addEventListener('focusin', e => { const n = e.target.closest('[data-c]'); if (n) light(n.dataset.c); });
  let armed; $$('.ctry').forEach(c => c.addEventListener('click', e => { if (matchMedia('(hover:none)').matches && armed !== c.dataset.c) { e.preventDefault(); armed = c.dataset.c; light(armed); } }));

  // about: the memory fills in as you read it
  const say = $('.say'); say.innerHTML = say.textContent.split(' ').map(w => `<span class="off">${w}</span>`).join(' ');
  const words = $$('span', say);
  // photo strip: drifts on its own, rests under the cursor, can be dragged
  const reel = $('.reel'), strip = $('.reel-t'); strip.append(...[...strip.children].map(n => { const c = n.cloneNode(true); c.firstChild.alt = ''; return c; }));
  let rx = 0, grab = null, hover = false, seen = false, last = 0;
  const drift = t => { const half = strip.scrollWidth / 2, dt = Math.min(50, t - last); last = t;
    if (!grab && !hover && !calm) rx -= dt * .045; rx = ((rx % half) - half) % half; strip.style.transform = `translateX(${rx}px)`; if (seen) requestAnimationFrame(drift); };
  new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !seen) { seen = true; last = performance.now(); requestAnimationFrame(drift); } seen = v; }).observe(reel);
  reel.onpointerenter = e => hover = e.pointerType === 'mouse'; reel.onpointerleave = () => hover = false;
  reel.onpointerdown = e => grab = { x: e.clientX, rx };
  addEventListener('pointermove', e => { if (grab) rx = grab.rx + e.clientX - grab.x; });
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => grab = null));
  const read = () => {
    const r = say.getBoundingClientRect(), p = calm ? 1 : (innerHeight * .86 - r.top) / (r.height + innerHeight * .3);
    words.forEach((w, i) => w.classList.toggle('off', i / words.length > p));
  };
  addEventListener('scroll', read, { passive: true }); read();

  // activities: the sun moves through the day
  const acts = $('.acts'), tabs = $$('.tabs a'), shots = $$('.stage img'), sun = $('.sun'), arc = $('.arc');
  let cur = 0, timer;
  const go = i => { cur = i; tabs.forEach((t, j) => t.classList.toggle('on', j === i)); shots.forEach((s, j) => { if (j === i) s.loading = 'eager'; s.classList.toggle('on', j === i); });
    const a = acts.getBoundingClientRect(), t = tabs[i].getBoundingClientRect(), r = arc.getBoundingClientRect(), x = (t.left - a.left + 29) / a.width, y = (1 - x) ** 2 * 196 + 2 * x * (1 - x) * -150 + x * x * 196;
    sun.style.left = x * 100 + '%'; sun.style.top = r.top - a.top + y / 200 * r.height + 'px'; sun.style.background = i === 5 ? '#fff' : i === 4 ? 'var(--amber)' : 'var(--yellow)'; };
  const stop = () => { clearInterval(timer); timer = 0; };
  tabs.forEach((t, i) => { t.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { stop(); go(i); } }); t.addEventListener('focus', () => { stop(); go(i); });
    let ready = false; t.addEventListener('pointerdown', () => ready = cur === i && !timer); t.addEventListener('click', e => { if (matchMedia('(hover:none)').matches && !ready) { e.preventDefault(); stop(); go(i); } }); });
  go(0); addEventListener('resize', () => go(cur)); addEventListener('load', () => go(cur));
  if (!calm) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); timer = setInterval(() => go((cur + 1) % 6), 4200); } }), { threshold: .5 }).observe(acts);

  // portraits
  $$('.gal').forEach(g => { const im = $$('img', g); let i = 0; if (im.length > 1 && !calm) setInterval(() => { im[i].classList.remove('on'); i = (i + 1) % im.length; im[i].loading = 'eager'; im[i].classList.add('on'); }, 3800); });

  // videos play in place, one at a time. YouTube refuses pages opened straight from disk,
  // so there the local preview server (Open Website.command) carries the player instead
  const disk = location.protocol === 'file:', local = 'http://localhost:4173/player.html'; let served = false, playing = null;
  if (disk) fetch(local, { mode: 'no-cors' }).then(() => served = true, () => {});
  $$('.vid').forEach(v => v.onclick = () => {
    const id = v.dataset.v;
    if (disk && !served) return open(`https://www.youtube.com/watch?v=${id}`, '_blank', 'noopener');
    if (playing) playing.box.replaceWith(playing.button);
    const f = document.createElement('iframe'), box = document.createElement('div');
    f.src = disk ? `${local}?v=${id}` : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;
    f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = v.getAttribute('aria-label');
    box.className = 'vid on'; box.append(f); v.replaceWith(box); playing = { box, button: v };
  });

  // quiet entrance for blocks below the fold
  if (!calm) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.hd,.deck,.about h2,.about-b>*,.vrow,.prop,.post,.pod-h,.ep,.give-t').forEach(b => { if (b.getBoundingClientRect().top > innerHeight) { b.classList.add('rv'); io.observe(b); } }); }

  // newsletter: connect to Mailchimp when the theme goes live
  $('.give form').onsubmit = e => e.preventDefault();
})();
