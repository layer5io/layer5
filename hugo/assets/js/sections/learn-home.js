// /learn/ feedback slider (Gatsby: react-slick in LearnPage-Sections/workshops.js, infinite: false).
// Minimal prev/next stepping over the server-rendered slides; Phase 4 may replace it (data-island="learn-feedback").
(() => {
  document.querySelectorAll('[data-island="learn-feedback"]').forEach((root) => {
    const slides = [...root.querySelectorAll('.lh-feedback__slide')];
    const prev = root.querySelector('.lh-feedback__prev');
    const next = root.querySelector('.lh-feedback__next');
    if (!slides.length || !prev || !next) return;
    let i = 0;
    const show = (n) => {
      i = Math.max(0, Math.min(slides.length - 1, n));
      slides.forEach((s, k) => { s.classList.toggle('is-active', k === i); if (k === i) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); });
      prev.hidden = i === 0;
      next.hidden = i === slides.length - 1;
    };
    prev.addEventListener('click', () => { show(i - 1); (prev.hidden ? next : prev).focus(); });
    next.addEventListener('click', () => { show(i + 1); (next.hidden ? prev : next).focus(); });
    show(0);
  });
})();
