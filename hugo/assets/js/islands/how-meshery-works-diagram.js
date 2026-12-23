/* "How Meshery Manages Cloud Native Infra" diagram (Gatsby sections/Meshery/How-meshery-works): the integrations around
   Meshery appear one by one as the features beside the sticky diagram scroll by. The server renders the diagram's final
   state as an <img>; when the section nears the viewport this inlines the same SVG (a cache hit), whose reveal groups
   carry data-hmw-step="<feature index>", and shows each group once the feature at that index enters the middle viewport
   band (rootMargin "-15% 0px -15% 0px", resetting to step 0 when scrolled back above the first feature). Reduced motion
   keeps the static final diagram. */
import { $, $$, reducedMotion, whenVisible } from "./lib/dom.js";

whenVisible(
  '[data-island="how-meshery-works-diagram"]',
  async (box) => {
    if (reducedMotion() || !("IntersectionObserver" in window)) return;
    const img = $("img", box);
    if (!img) return;
    let svg;
    try {
      const res = await fetch(img.currentSrc || img.src);
      if (!res.ok) return;
      svg = new DOMParser().parseFromString(
        await res.text(),
        "image/svg+xml",
      ).documentElement;
    } catch {
      return;
    }
    if (!svg || svg.nodeName !== "svg") return;
    svg = document.importNode(svg, true);
    svg.setAttribute("class", `${img.className} mshr-hmw__svg`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", img.alt);
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    const groups = $$("[data-hmw-step]", svg);
    const features = $$(".mshr-hmw__feature", box.closest(".mshr-hmw"));
    const inView = features.map(() => false);
    let active = 0;
    const render = () =>
      groups.forEach((g) =>
        g.classList.toggle("hmw-hidden", active < +g.dataset.hmwStep),
      );
    render();
    img.replaceWith(svg);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          inView[features.indexOf(e.target)] = e.isIntersecting;
        });
        const i = inView.lastIndexOf(true);
        if (i !== -1 && i !== active) {
          active = i;
          render();
        } else if (
          i === -1 &&
          features[0] &&
          features[0].getBoundingClientRect().top > 0 &&
          active !== 0
        ) {
          active = 0;
          render();
        }
      },
      { rootMargin: "-15% 0px -15% 0px", threshold: 0 },
    );
    features.forEach((f) => io.observe(f));
  },
  "400px",
);
