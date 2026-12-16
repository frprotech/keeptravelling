// Activities page: each word plays its small scene once, when it comes into view
(() => {
  const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { see.unobserve(e.target); e.target.classList.add('in'); } }), { threshold: .45 });
  document.querySelectorAll('.do').forEach(d => see.observe(d));
})();
