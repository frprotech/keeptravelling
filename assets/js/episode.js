// One podcast episode: the whole video and the reels load only when asked for
document.querySelectorAll('.ep-v').forEach(b => b.addEventListener('click', () => {
  if (b.classList.contains('on')) return;
  const f = document.createElement('iframe'); f.src = b.dataset.clip; f.title = b.getAttribute('aria-label').replace('Play: ', '');
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
  document.querySelector('.ep-play')?.pause(); b.classList.add('on'); b.append(f);
}));
