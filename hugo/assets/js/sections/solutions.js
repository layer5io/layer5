// solutions.js: Gatsby FeatureHero/SolutionHero scroll tilt (partials/sections/solutions/common/feature-hero.html).
// Once the hero image reaches the top of the viewport, it tilts back by scrollY/50 degrees; otherwise it is flat.
(() => {
  const img = document.querySelector("[data-hero-tilt]");
  if (!img || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  let ticking = false;
  const update = () => {
    ticking = false;
    img.style.transform =
      img.getBoundingClientRect().top <= 110
        ? `rotateX(${-window.scrollY / 50}deg)`
        : "";
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
})();
