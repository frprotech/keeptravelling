(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, root = document.documentElement;

  // through the front door: scrolling walks towards the opening until its light fills the panel and becomes the page
  const hero = $('.pg-hero'), track = $('.pg-track'), rig = $('.pg-rig'), sun = $('.pg-sun');
  if (hero && !calm) {
    const wide = matchMedia('(min-height:540px)');
    let on = false, cx, cy, len, raf = 0;
    const size = () => {
      on = wide.matches; root.classList.toggle('pg-go', on); rig.style.transform = ''; sun.style.opacity = hero.style.opacity = '';
      if (!on) return;
      track.style.setProperty('--pgh', hero.offsetHeight + 2 * hero.offsetLeft + 'px');
      const [ox, oy] = getComputedStyle(rig).transformOrigin.split(' ').map(parseFloat);
      cx = hero.offsetWidth / 2 - rig.offsetLeft - ox; cy = hero.offsetHeight * .5 - rig.offsetTop - oy; len = hero.offsetHeight; walk();
    };
    const walk = () => { raf = 0; if (!on) return;
      const p = Math.min(1, Math.max(0, scrollY / len)), e = p * p * (3 - 2 * p), s = Math.exp(p ** 1.25 * Math.log(5));
      rig.style.transform = p ? `translate3d(${cx * e}px,${cy * e}px,0) scale(${s})` : '';
      // the light takes the hall first, a pale plain stays behind the first words, then the page is white
      const q = scrollY / len, w = Math.min(1, Math.max(0, (q - .4) / .4)) ** 1.4 * .84 + Math.min(1, Math.max(0, (q - .95) / .25)) * .16;
      sun.style.opacity = w; hero.style.opacity = w > .995 ? 0 : '';
    };
    let w0 = innerWidth; size(); addEventListener('resize', () => { if (innerWidth !== w0 || innerWidth > 1000) { w0 = innerWidth; size(); } }); wide.addEventListener('change', size);
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(walk); }, { passive: true });
  }

  // the steps to the plane light up one after another
  const steps = $$('.pg-steps span');
  if (steps.length && !calm) {
    const lit = () => steps.forEach(s => s.classList.toggle('off', s.getBoundingClientRect().top > innerHeight * .74));
    lit(); addEventListener('scroll', lit, { passive: true });
  }

  // two dashed lines. Each stop is [element, x, y] in shares of that element, then optional pixels
  const walkEl = $('.pg-walk');
  if (!walkEl) return;
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'pg-way'); svg.setAttribute('aria-hidden', 'true');
  const lines = ['pg-you', 'pg-him'].map(c => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', c); svg.append(g); return { g, at: 0, d: [] }; });
  walkEl.append(svg);
  const ROUTE = {
    you: [['.pg-1', .64, 0, 0, -140], ['.pg-1 h2', 1.06, .3], ['.pg-1 h2', 1.1, .8], ['.pg-drive', .7, .2], ['.pg-drive', .2, .55]],
    him: [['.pg-drive', .8, .5], ['.pg-drive', .2, .55]],
    both: [['.pg-1t', 1.2, .9], ['.pg-1t', 1, 1, 0, 70], ['.pg-steps', .12, 0, 0, -50], ['.pg-steps', .05, .16], ['.pg-steps', .07, .45], ['.pg-steps', .03, .74], ['.pg-steps', .1, 1, 0, 40], ['.pg-1e', -.6, .3], ['.pg-1e', -.45, 1, 0, 70], ['.pg-sky', .6, .1],
      ['.pg-sky', .5, .9], ['.pg-2t p:nth-child(1)', 1.12, 0], ['.pg-2t p:nth-child(1)', 1.1, .8], ['.pg-2t .pg-b', .3, 0, 0, -56], ['.pg-2t .pg-b', 0, 0, 0, -44], ['.pg-2t .pg-b', -.12, .3], ['.pg-2t .pg-b', -.1, 1],
      ['.pg-finger', .4, .1], ['.pg-finger', .8, .16], ['.pg-3t', .07, .26], ['.pg-3t', .1, .45], ['.pg-3t', .05, .7], ['.pg-3t', .1, 1],
      ['.pg-4', .72, -.02], ['.pg-4', .93, .1], ['.pg-4', .93, .42], ['.pg-4c', .9, 0, 0, -120], ['.pg-4c', .45, 0, 0, -70], ['.pg-4c', 0, 0, 0, -110], ['.pg-4c', -.2, 0],
      ['.pg-5 h2', -.3, 0], ['.pg-5 h2', -.2, 1, 0, 10], ['.pg-5 h2', .3, 1, 0, 64], ['.pg-5 h2', .75, 1, 0, 50], ['.pg-map', .572, .02], ['.pg-map', .64, .5], ['.pg-map', .66, 1.02], ['.pg-5p', 1.35, .6], ['.pg-5p', 1.75, 1, 0, 60], ['.pg-5e', 1.1, .6],
      ['.pg-5e', .9, 1, 0, 70], ['.pg-6 h2', .2, 0, 0, -60], ['.pg-6 h2', -.18, .3], ['.pg-6b', -.2, .2], ['.pg-6b', -.12, 1.1], ['.pg-6c', -.7, .7], ['.pg-me', .36, -.02], ['.pg-me', .4, .2]]
  };
  // narrow screens: the pair walks in the page margin (l, r) and crosses over between the chapters
  const NARROW = {
    you: [['.pg-1', .6, 0, 0, -40], ['.pg-1 h2', 'r', -.1], ['.pg-1t', 'r', .3], ['.pg-1t', 'r', .85], ['.pg-drive', .8, .2], ['.pg-drive', .3, .7]],
    him: [['.pg-drive', .5, .3], ['.pg-drive', .3, .7]],
    both: [['.pg-drive', .24, 1, 0, 8], ['.pg-drive', .12, 1, 0, 40], ['.pg-steps', 'l', 0, 0, -14], ['.pg-steps', 'l', .5], ['.pg-1e', 'l', 1, 0, 4], ['.pg-sky', .3, 0, 0, -30], ['.pg-sky', .6, .06], ['.pg-arms', .8, .9], ['.pg-back', 'r', .7], ['.pg-2t p:nth-child(1)', 'r', .5], ['.pg-2t p:nth-child(1)', 'r', 1, 0, 2], ['.pg-2t p:nth-child(1)', .5, 1, 0, 44], ['.pg-2t p:nth-child(2)', 'l', 0, 0, -2], ['.pg-2t p:nth-child(2)', 'l', .5], ['.pg-2t p:nth-child(2)', 'l', 1, 0, 4],
      ['.pg-2t p:nth-child(2)', .5, 1, 0, 48], ['.pg-2t .pg-b', 'r', 0, 0, -2], ['.pg-2t .pg-b', 'r', .9], ['.pg-finger', .7, .1], ['.pg-finger', .8, .9], ['.pg-3t h2', 'r', .3], ['.pg-3t', 'r', .5], ['.pg-3t', 'r', 1, 0, -6], ['.pg-4', .6, 0, 0, -34], ['.pg-4', .14, 0, 0, 10], ['.pg-4 h2', 'l', .2], ['.pg-4b', 'l', 0], ['.pg-4b', 'l', 1, 0, 6], ['.pg-4c', .5, 0, 0, -56], ['.pg-4c', 'r', 0, 0, -6], ['.pg-4c', 'r', .6], ['.pg-4d', 'r', 1, 0, 14], ['.pg-4', .6, 1, 0, 30],
      ['.pg-5 h2', 'l', 0, 0, -6], ['.pg-5t', 'l', .4], ['.pg-5t', 'l', 1, 0, 4], ['.pg-map', .36, 0, 0, -40], ['.pg-map', .572, .03], ['.pg-map', .66, .98], ['.pg-5p', 'r', .1], ['.pg-5p', 'r', 1, 0, 4], ['.pg-5e', .5, 0, 0, -52], ['.pg-5e', 'l', 0, 0, -6], ['.pg-5e', 'l', .5], ['.pg-5e', 'l', 1, 0, 6], ['.pg-6 h2', .45, 0, 0, -40], ['.pg-6 h2', 'r', .2], ['.pg-6b', 'r', .5], ['.pg-6c', 'r', 1, 0, 4], ['.pg-me', .6, 0, 0, -44], ['.pg-me', .4, .1]]
  };
  const spline = P => { const out = [], A = [P[0], ...P, P[P.length - 1]]; // centripetal Catmull-Rom: passes every stop without kinks
    for (let i = 0; i < A.length - 3; i++) { const q = A.slice(i, i + 4), t = [0]; for (let k = 1; k < 4; k++) t[k] = t[k - 1] + Math.max(1, Math.sqrt(Math.hypot(q[k][0] - q[k - 1][0], q[k][1] - q[k - 1][1])));
      const mix = (a, b, ta, tb, x) => [0, 1].map(j => ((tb - x) * a[j] + (x - ta) * b[j]) / (tb - ta));
      for (let k = 0; k < 60; k++) { const x = t[1] + (t[2] - t[1]) * k / 60, a1 = mix(q[0], q[1], t[0], t[1], x), a2 = mix(q[1], q[2], t[1], t[2], x), a3 = mix(q[2], q[3], t[2], t[3], x);
        out.push(mix(mix(a1, a2, t[0], t[2], x), mix(a2, a3, t[1], t[3], x), t[1], t[2], x)); } }
    return out; };
  const draw = () => {
    const W = walkEl.getBoundingClientRect(), small = innerWidth < 1001;
    const edge = parseFloat(getComputedStyle($('.pg-1')).paddingLeft) * .5, map = small ? NARROW : ROUTE, side0 = small ? Math.min(6, edge / 3) : 8, step = small ? 19 : 25, long = small ? 10 : 14;
    const at = ([s, x, y, dx = 0, dy = 0]) => { const r = $(s, walkEl).getBoundingClientRect(), up = s.startsWith('.pg-4') ? 4 : 0; if (x === 'l' || x === 'r') return [x === 'l' ? edge + up : W.width - edge - up, r.top - W.top + r.height * y + dy]; return [r.left - W.left + r.width * x + dx, r.top - W.top + r.height * y + dy]; };
    const both = map.both.map(at), seed = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v) - .5; };
    [map.you, map.him].forEach((lead, k) => {
      const l = lines[k], pts = spline([...lead.map(at), ...both]), side = (k ? 1 : -1) * side0; l.g.textContent = ''; l.d = []; l.at = 0;
      let run = 0, next = 0;
      for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x, y] = pts[i], n = Math.hypot(x - x0, y - y0); run += n;
        if (run >= next && n) { const ux = (x - x0) / n, uy = (y - y0) / n, j = seed(l.d.length + k * 99), a = j * .14, vx = ux * Math.cos(a) - uy * Math.sin(a), vy = ux * Math.sin(a) + uy * Math.cos(a), L = long * (1 + j * .3) / 2, keep = small ? Math.max(side0 + 3, Math.min(W.width - side0 - 3, x)) : x, ox = keep - uy * side, oy = y + ux * side;
          const p = document.createElementNS(NS, 'path'); p.setAttribute('d', `M${(ox - vx * L).toFixed(1)} ${(oy - vy * L).toFixed(1)}L${(ox + vx * L).toFixed(1)} ${(oy + vy * L).toFixed(1)}`); l.g.append(p); l.d.push([oy, p]); next = run + step; } }
    });
    go();
  };
  let tick = 0;
  const go = () => { if (!tick) tick = requestAnimationFrame(pace); };
  const pace = () => { tick = 0; const edge = calm ? 1e9 : innerHeight * .78 - walkEl.getBoundingClientRect().top; let more = false;
    lines.forEach(l => { let to = l.at; while (to < l.d.length && l.d[to][0] <= edge) to++; const n = Math.min(to, l.at + (calm ? 1e9 : Math.max(1, Math.ceil((to - l.at) / 14)))); for (; l.at < n; l.at++) l.d[l.at][1].classList.add('on'); if (l.at < to) more = true; });
    if (more) go(); };
  draw(); addEventListener('load', draw); document.fonts && document.fonts.ready.then(draw);
  addEventListener('scroll', go, { passive: true });
  let t, w = innerWidth; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (innerWidth !== w) { w = innerWidth; draw(); } }, 200); });
})();
