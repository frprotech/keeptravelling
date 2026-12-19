// One podcast episode: the Interview Highlights video loads only when asked for
(() => {
  const b = document.querySelector('.ep-v'); if (!b) return;
  b.addEventListener('click', () => { if (b.classList.contains('on')) return; const f = document.createElement('iframe'); f.src = b.dataset.clip; f.title = 'Interview Highlights'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; b.classList.add('on'); b.append(f); }, { once: false });
})();
