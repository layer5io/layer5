/* home-base.js: shared behavior for the P3-11 marketing pages (home, /products, /solutions/*), loaded with
   `scripts: [home-base]`. Scroll reveal: [data-reveal] gets .fade-in while it is in view, like the Gatsby
   IntersectionObserver hooks (home-base.css keeps everything visible without JS or with reduced motion). */
(() => {
  const els = document.querySelectorAll("[data-reveal]");
  if (!els.length) return;
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("fade-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) =>
        e.target.classList.toggle("fade-in", e.isIntersecting),
      );
    },
    { threshold: 0.1 },
  );
  els.forEach((el) => io.observe(el));
})();
