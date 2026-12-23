// /cloud-native-management/kanvas/design/: drop-in animation for the Kanvas Designer locator and map,
// and fade-in for the integrations diagram when scrolled into view
// (Gatsby kanvas-design-hero.js & kanvas-design-integrations.js).
(() => {
  const observe = (selector, threshold) => {
    const target = document.querySelector(selector);
    if (!target) return;
    if (!("IntersectionObserver" in window)) {
      target.classList.add("is-in-view");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          e.target.classList.toggle("is-in-view", e.isIntersecting);
        });
      },
      { threshold },
    );
    io.observe(target);
  };
  observe(".kd-hero__image", 0.8);
  observe(".kd-integrations__image", 0.6);
})();
