// /cloud-native-management/kanvas/operate/: on small or touch screens, reveal a feature card's overlay image while
// the card is in view (Gatsby observe-feature-cards.js). Desktop hover/focus is handled in CSS.
(() => {
  const cards = document.querySelectorAll(".op-card[data-feature-id]");
  if (!cards.length || !("IntersectionObserver" in window)) return;
  const media = window.matchMedia(
    "(max-width: 992px), (hover: none), (any-pointer: coarse)",
  );
  let observer;
  const update = () => {
    if (observer) observer.disconnect();
    cards.forEach((c) => c.classList.remove("is-active"));
    if (!media.matches) return;
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) =>
          e.target.classList.toggle(
            "is-active",
            e.isIntersecting && e.intersectionRatio >= 0.25,
          ),
        );
      },
      { threshold: 0.25 },
    );
    cards.forEach((c) => observer.observe(c));
  };
  update();
  media.addEventListener("change", update);
})();
