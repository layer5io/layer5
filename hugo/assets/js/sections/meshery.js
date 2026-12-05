// /cloud-native-management/meshery/: the feature list (>= 768px) of Gatsby src/components/Features-carousel. The
// sliders on this page (Kanvas slides, the < 768px feature carousel) are the carousel island.
(() => {
  const show = (panels, idx) => panels.forEach((p, i) => { p.hidden = i !== idx; });

  // Feature list (>= 768px): clicking a feature opens it and shows its image.
  document.querySelectorAll('[data-mshr-features]').forEach((root) => {
    const items = [...root.querySelectorAll('.options > .feature')];
    const panels = [...root.querySelectorAll('.mshr-fc__panel')];
    items.forEach((item, idx) => item.querySelector('button.heading').addEventListener('click', () => {
      items.forEach((it, i) => {
        it.classList.toggle('active-feature', i === idx);
        it.querySelector('button.heading').setAttribute('aria-expanded', String(i === idx));
      });
      show(panels, idx);
    }));
  });
})();
