// /cloud-native-management/meshery/meshery-operator/: prev/next for the deployment diagrams (stand-in for react-slick,
// Phase 4 island "operator-slider"). The HTML already shows the first diagram.
(() => {
  document.querySelectorAll('[data-mshr-slider]').forEach((root) => {
    const slides = [...root.querySelectorAll('.mshr-op__slide')];
    const arrows = [...root.querySelectorAll('[data-dir]')];
    let current = 0;
    const go = (idx) => {
      current = Math.max(0, Math.min(idx, slides.length - 1));
      slides.forEach((s, i) => { s.hidden = i !== current; });
      arrows.forEach((a) => { a.disabled = (a.dataset.dir === '-1' && current === 0) || (a.dataset.dir === '1' && current === slides.length - 1); });
    };
    arrows.forEach((a) => a.addEventListener('click', () => go(current + Number(a.dataset.dir))));
  });
})();
