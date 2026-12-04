// /cloud-native-management/meshery/: small vanilla stand-ins for the Gatsby react-slick sliders (Phase 4 islands
// "kanvas-slider" and "features-carousel"). The HTML already shows the first slide; this only switches slides.
(() => {
  const show = (panels, idx) => panels.forEach((p, i) => { p.hidden = i !== idx; });

  // Kanvas slider: thumbnail tabs switch the slide.
  document.querySelectorAll('[data-mshr-tabs]').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    const arrows = [...root.querySelectorAll('[data-dir]')];
    let current = 0;
    const go = (idx) => {
      current = Math.max(0, Math.min(idx, tabs.length - 1));
      tabs.forEach((t, i) => t.setAttribute('aria-selected', String(i === current)));
      show(panels, current);
      arrows.forEach((a) => { a.disabled = (a.dataset.dir === '-1' && current === 0) || (a.dataset.dir === '1' && current === tabs.length - 1); });
    };
    tabs.forEach((tab, idx) => tab.addEventListener('click', () => go(idx)));
    arrows.forEach((a) => a.addEventListener('click', () => go(current + Number(a.dataset.dir))));
  });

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

  // Feature carousel (< 768px): dots switch slides; autoplay every 3.5 s unless reduced motion is requested.
  document.querySelectorAll('[data-mshr-carousel]').forEach((root) => {
    const slides = [...root.querySelectorAll('.mshr-fc__slide')];
    const dots = [...root.querySelectorAll('.mshr-fc__dots button')];
    let current = 0;
    const go = (idx) => {
      current = (idx + slides.length) % slides.length;
      show(slides, current);
      dots.forEach((d, i) => d.setAttribute('aria-pressed', String(i === current)));
    };
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let paused = false;
      root.addEventListener('mouseenter', () => { paused = true; });
      root.addEventListener('mouseleave', () => { paused = false; });
      root.addEventListener('focusin', () => { paused = true; });
      root.addEventListener('focusout', () => { paused = false; });
      setInterval(() => { if (!paused && root.offsetParent !== null) go(current + 1); }, 3500);
    }
  });
})();
