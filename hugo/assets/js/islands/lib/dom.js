/* Helpers shared by islands. Imported (and bundled into each island that uses them), never loaded on their own. */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Site base path, for URLs islands build at runtime (PR previews serve the site under a sub-path). */
export const base = (() => {
  const raw = document.documentElement.dataset.base || "/";
  return raw.endsWith("/") ? raw : `${raw}/`;
})();

export const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Runs init(el) for each element matching selector, once, when it comes within rootMargin of the viewport. */
export function whenVisible(selector, init, rootMargin = "200px") {
  const els = $$(selector);
  if (!els.length) return;
  if (!("IntersectionObserver" in window)) {
    els.forEach(init);
    return;
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        init(e.target);
      }),
    { rootMargin },
  );
  els.forEach((el) => io.observe(el));
}

/* Current site theme ("light" | "dark") and a subscription to toggle changes (<html data-theme>). */
export const theme = () =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";
export function onThemeChange(cb) {
  const mo = new MutationObserver(() => cb(theme()));
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => mo.disconnect();
}

/* Value of a CSS custom property on <html>, e.g. css('--accent'). */
export const css = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();
