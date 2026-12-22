// /cloud-native-management/kanvas/design/: drop-in animation for the Kanvas Designer locator and map
// when scrolled into view (Gatsby src/sections/Kanvas/Kanvas-design/kanvas-design-hero.js).
(() => {
  const target = document.querySelector(".kd-hero__image");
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
    { threshold: 0.8 },
  );
  io.observe(target);
})();
