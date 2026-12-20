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

// Bidirectional scroll-reveal for the zoom levels funnel, Kanvas Designer locator/map, and integrations diagram.
(() => {
  const targets = document.querySelectorAll(
    ".op-views__image, .kd-hero__image, .dd__diagram",
  );
  if (!targets.length) return;
  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-in-view"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        e.target.classList.toggle("is-in-view", e.isIntersecting);
      });
    },
    { threshold: 0.2 },
  );
  targets.forEach((el) => io.observe(el));
})();

// Scroll-linked parallax & fade for Kanvas Designer locator pin, Zoom Levels funnel, and Integrations diagram (smooth down & up).
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const hero = document.querySelector(".kd-hero__image");
  const locator = hero?.querySelector(".kd-hero__locator");
  const views = document.querySelector(".op-views__image");
  const levels = views?.querySelector(".op-views__levels");
  const diagram = document.querySelector(".dd__diagram");
  if ((!hero || !locator) && (!views || !levels) && !diagram) return;
  let raf = 0;
  const update = () => {
    raf = 0;
    const vh = window.innerHeight || 1;
    if (diagram) {
      const rect = diagram.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh * 0.75)));
      const scale = 0.9 + 0.1 * progress;
      diagram.style.opacity = String(progress.toFixed(3));
      diagram.style.transform = `scale(${scale.toFixed(3)})`;
    }
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
})();
