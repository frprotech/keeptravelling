(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // header + hero depth
  const top = $('#top'), word = $('.h-b');
  const onScroll = () => {
    const y = scrollY; top.classList.toggle('solid', y > 60);
    if (word && !calm && y < innerHeight) { word.style.translate = `-50% ${y * .2}px`; }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // menu
  const burger = $('.burger'), drawer = $('#drawer');
  const menu = open => { drawer.hidden = !open; top.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; };
  burger.onclick = () => menu(drawer.hidden);
  addEventListener('keydown', e => e.key === 'Escape' && !drawer.hidden && menu(false));
  matchMedia('(min-width:1101px)').addEventListener('change', e => e.matches && menu(false));

  // Cookies: a small card until the visitor chooses. The choice is kept in the browser ('yes' or 'no') and told to the page as the event kt-cookies.
  // Google Analytics and Microsoft Clarity may only be loaded after 'yes'. The Cookies page has a button that opens the card again
  const home = $('.brand')?.getAttribute('href') || './', CK = 'kt-cookies';
  const cookies = () => {
    if ($('.ck')) return;
    const c = document.createElement('section'); c.className = 'ck'; c.setAttribute('aria-label', 'Cookies');
    c.innerHTML = `<p>We use cookies to see how visitors use our website, so that we can improve it. <a href="${home}cookies/">Read more</a></p><div><button type="button" class="btn btn-ink" data-ck="yes"><span>Accept</span></button><button type="button" class="btn ck-no" data-ck="no"><span>Decline</span></button></div>`;
    if ($('.t1-nav, .d1-nav')) c.classList.add('lift');
    c.addEventListener('click', e => { const b = e.target.closest('[data-ck]'); if (!b) return;
      try { localStorage.setItem(CK, b.dataset.ck); } catch {} c.classList.remove('in'); setTimeout(() => c.remove(), 400); dispatchEvent(new CustomEvent('kt-cookies', { detail: b.dataset.ck })); });
    document.body.append(c); setTimeout(() => c.classList.add('in'), 60);
  };
  let chosen = null; try { chosen = localStorage.getItem(CK); } catch {}
  if (!chosen) setTimeout(cookies, 1200);
  $$('[data-cookies]').forEach(b => b.onclick = cookies);

  // Privately Guided has its own page. The home page only links to it in the footer, every other page offers it in a small card
  // that comes up after a while or half way down the page. Closed, it stays away for three days; opened, for a month.
  const root = $('.brand')?.getAttribute('href') || './';
  if (root !== './' && !/\/privately-guided\//.test(location.pathname) && !$('.lg-body')) {
    const key = 'kt-guided', until = +(localStorage.getItem(key) || 0);
    if (Date.now() > until) {
      const card = document.createElement('aside');
      card.className = 'pg-pop'; card.setAttribute('aria-label', 'Privately Guided'); card.hidden = true;
      card.innerHTML = `<button class="pg-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
<div class="pg-ph"><img src="${root}assets/img/guided-rael.webp" alt="Rael Zieve, founder of Keep Travelling" width="692" height="380" loading="lazy"><p><b>Rael Zieve</b>Founder,<br>Keep Travelling</p></div>
<div class="pg-tx2"><p class="pg-q">Do you want to be privately guided?</p><p>Travel Africa with Rael Zieve, enjoying personal guidance from departure to return on a seamless, luxury private journey</p>
<a class="btn btn-ink" href="${root}privately-guided/"><span>Read More</span><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8.500 7H17v8.500"/></svg></i></a></div>`;
      if ($('.t1-nav, .deck')) card.classList.add('lift');
      document.body.append(card);
      const away = days => { try { localStorage.setItem(key, Date.now() + days * 864e5); } catch {} };
      let shown = false, timer;
      const show = () => { if (shown || $('.ck')) return; shown = true; clearTimeout(timer); removeEventListener('scroll', half); card.hidden = false; requestAnimationFrame(() => card.classList.add('in')); };
      const half = () => scrollY > (document.documentElement.scrollHeight - innerHeight) * .45 && show();
      timer = setTimeout(show, 25000); addEventListener('kt-cookies', () => { clearTimeout(timer); timer = setTimeout(show, 20000); }); addEventListener('scroll', half, { passive: true });
      $('.pg-x', card).onclick = () => { away(3); card.classList.remove('in'); setTimeout(() => card.remove(), 400); };
      $('a', card).onclick = () => away(30);
    }
  }

  // Read more: opens the rest of a text in place
  $$('.rm').forEach((box, i) => {
    const b = document.createElement('button'), body = $('.rm-in', box); body.id = 'more-' + i;
    b.type = 'button'; b.className = 'rm-b'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', body.id);
    b.innerHTML = '<span>Read More</span><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></i>'; box.append(b);
    b.onclick = () => { const on = box.classList.toggle('open'); b.setAttribute('aria-expanded', on); $('span', b).textContent = on ? 'Read Less' : 'Read More'; if (!on) box.parentNode.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
  });

  // the floating call to action: comes up after the hero, steps aside for the footer, for any other contact button on screen,
  // and for the podcast player. The Privately Guided card stands on top of it. Pages with their own bar at the foot keep that one
  if (!/\/contact-us\//.test(location.pathname) && !$('.t1-nav, .d1-nav')) {
    const fab = document.createElement('a'); fab.className = 'btn fab'; fab.href = root + 'contact-us/';
    fab.innerHTML = '<span>Plan Your African Journey</span><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8.500 7H17v8.500"/></svg></i>'; document.body.append(fab);
    const near = new Set(), set = () => fab.classList.toggle('in', scrollY > innerHeight * .5 && !near.size && !$('.deck:not([hidden])'));
    const io = new IntersectionObserver(es => { es.forEach(e => near[e.isIntersecting ? 'add' : 'delete'](e.target)); set(); });
    [$('.foot'), ...$$('main .btn[href*="contact-us"]')].forEach(x => x && io.observe(x));
    addEventListener('scroll', set, { passive: true }); addEventListener('click', () => setTimeout(set, 450)); set();
  }

  // inner pages share this file, so every section below first checks that it is on the page

  // tours ride on the rim of a wheel: drag, arrows or keyboard focus
  if ($('.wheel')) {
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
  }

  // reviews: a row you can swipe, drag or step through. The first card in view is the one in focus
  if ($('.q-row')) {
  const row = $('.q-row'), qs = $$('.quote'), full = $('.q-full'), bar = $('.q-bar i');
  let goal = 0, pull = null, idle;
  const pace = () => qs[1].offsetLeft - qs[0].offsetLeft, seats = () => Math.max(1, Math.round((row.clientWidth - 2 * parseFloat(getComputedStyle(row).paddingLeft)) / pace() - .2));
  const tail = () => qs.length - seats();
  const mark = () => { const s = seats(), i = Math.round(row.scrollLeft / pace()), end = row.scrollLeft >= row.scrollWidth - row.clientWidth - 4, f = end && s === 1 ? qs.length - 1 : i; // the first card in view wears the yellow
    qs.forEach((a, j) => a.classList.toggle('on', j === f)); bar.style.transform = `scaleX(${Math.min(1, (i + s) / qs.length)})`; clearTimeout(idle); idle = setTimeout(() => goal = i, 160); };
  const slide = i => { goal = i; row.scrollTo({ left: i * pace(), behavior: calm ? 'auto' : 'smooth' }); };
  const trim = () => qs.forEach(a => { const b = $('.q-body', a), r = $('.q-role', a); $('.q-more', a).hidden = b.scrollHeight <= b.clientHeight + 4 && r.scrollHeight <= r.clientHeight + 4; });
  row.addEventListener('scroll', mark, { passive: true }); addEventListener('resize', () => { trim(); mark(); }); trim(); mark(); document.fonts?.ready.then(() => { trim(); mark(); });
  $$('.q-nav .arw').forEach(b => b.onclick = () => { const e = tail(), t = goal + +b.dataset.dir; slide(t < 0 ? e : t > e ? 0 : t); });
  row.onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k && e.target === row) { e.preventDefault(); slide(Math.max(0, Math.min(tail(), goal + k))); } };
  row.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) pull = { x: e.clientX, l: row.scrollLeft, d: 0 }; });
  addEventListener('pointermove', e => { if (!pull) return; pull.d = e.clientX - pull.x; if (Math.abs(pull.d) > 5) { row.classList.add('drag'); row.scrollLeft = pull.l - pull.d; } });
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { if (!pull) return; const { d, l } = pull; pull = null; if (Math.abs(d) <= 5) return;
    const from = Math.round(l / pace()), to = Math.round(row.scrollLeft / pace()); slide(Math.max(0, Math.min(tail(), to === from && Math.abs(d) > 40 ? from - Math.sign(d) : to)));
    setTimeout(() => row.classList.remove('drag'), calm ? 0 : 600); }));
  // the whole review opens over the page, so the row keeps its height
  const lock = on => document.body.style.overflow = on ? 'hidden' : '';
  $$('.q-more').forEach(b => b.onclick = () => { const a = b.closest('.quote'), box = $('.q-in', full); box.replaceChildren($('.q-who', a).cloneNode(true), $('.q-body', a).cloneNode(true)); full.showModal(); box.scrollTop = 0; lock(true); });
  $('.q-x').onclick = () => full.close(); full.onclick = e => e.target === full && full.close(); full.addEventListener('close', () => lock(false));
  }

  // destinations: list and map speak to each other
  if ($('.dest')) {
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
  }

  // strips that drift on their own, rest under the cursor and can be dragged: the two rows of properties
  const drift = (box, strip, way, speed) => {
    const set = [...strip.children], gap = parseFloat(getComputedStyle(set[0]).marginRight);
    const wide = () => set.reduce((w, n) => w + n.offsetWidth + parseFloat(getComputedStyle(n).marginRight), 0);
    const fill = () => { while (strip.children.length < set.length * (Math.ceil(innerWidth / wide()) + 1)) set.forEach(n => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $$('img', c).forEach(i => i.alt = ''); if (c.href) c.tabIndex = -1; strip.append(c); }); };
    let x = 0, span = 0, grab = null, held = 0, rest = false, seen = false, last = 0;
    const size = () => { fill(); span = wide(); };
    const step = t => { const dt = Math.min(50, t - last); last = t;
      if (!grab && !rest && !calm) x += way * dt * speed; x = ((x % span) - span) % span; strip.style.transform = `translate3d(${x}px,0,0)`; if (seen) requestAnimationFrame(step); };
    size(); addEventListener('resize', size);
    // photos load together a little before the strip scrolls into view, so none arrives blank
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); $$('img', strip).forEach(i => i.loading = 'eager'); } }), { rootMargin: '1200px 0px' }).observe(box);
    new IntersectionObserver(es => { const v = es[es.length - 1].isIntersecting; if (v && !seen) { seen = true; last = performance.now(); requestAnimationFrame(step); } seen = v; }).observe(box);
    box.addEventListener('pointerenter', e => rest = e.pointerType === 'mouse'); box.addEventListener('pointerleave', () => rest = false);
    box.addEventListener('pointerdown', e => { grab = { at: e.clientX, x }; held = 0; });
    addEventListener('pointermove', e => { if (!grab) return; const d = e.clientX - grab.at; held = Math.max(held, Math.abs(d)); x = grab.x + d; });
    ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => grab = null));
    box.addEventListener('click', e => { if (held > 5) e.preventDefault(); }, true);
    box.addEventListener('focusin', e => { box.scrollLeft = 0; if (!e.target.matches(':focus-visible')) return; rest = true; x = gap - e.target.offsetLeft; });
    box.addEventListener('focusout', () => rest = false);
  };
  $$('.belt').forEach(b => drift(b, b.firstElementChild, +b.dataset.dir, .04));

  // about (no longer on the home page, kept in case it comes back): the words fill in as you read them
  if ($('.say')) {
  const say = $('.say'); say.innerHTML = say.textContent.split(' ').map(w => `<span class="off">${w}</span>`).join(' ');
  const words = $$('span', say);
  if ($('.reel')) drift($('.reel'), $('.reel-t'), -1, .045);
  const read = () => {
    const r = say.getBoundingClientRect(), p = calm ? 1 : (innerHeight * .86 - r.top) / (r.height + innerHeight * .3);
    words.forEach((w, i) => w.classList.toggle('off', i / words.length > p));
  };
  addEventListener('scroll', read, { passive: true }); read();
  }

  // activities: the sun moves through the day
  if ($('.acts')) {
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
  }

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
    $$('.hd,.q-row,.about h2,.about-b>*,.vrow,.belts,.post,.pod-h,.ep,.give-t,.vids-h').forEach(b => { if (b.getBoundingClientRect().top > innerHeight) { b.classList.add('rv'); io.observe(b); } }); }

  // newsletter: connect to Mailchimp when the theme goes live
  const join = $('.give form'); if (join) join.onsubmit = e => e.preventDefault();
})();
