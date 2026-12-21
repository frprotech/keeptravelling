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

})();
