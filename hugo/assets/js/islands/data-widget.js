/* "data-widget" island family: live data from Layer5 Cloud (P4 · live data widgets). Every hook is server-rendered with
   its last known value (data/cloud/live.yaml, data/integrations/catalog.yaml), so with the API down nothing changes
   and nothing is logged. Kind by data-widget on the [data-island="data-widget"] root:
   - "counters" (default): [data-count] numbers count up from 0 when fully in view, like reusecore/Counter
     (react-countup + react-visibility-sensor). data-count-src/-field fetch the target (e.g. totalRuns).
     Under prefers-reduced-motion the number is just set, never animated.
   - "catalog": the integration page's catalog designs (CatalogGrid.js), refreshed from the API, "Load More" adds 5.
   Endpoints come from hugo.yaml params.cloud via data-* attributes. */
import { $, $$, reducedMotion } from "./lib/dom.js";
import { getJSON } from "./lib/data-fetch.js";
import { animateCount, formatCount } from "./lib/data-count.js";
import { catalogURL, fillCard, toDesign } from "./lib/data-catalog.js";

function counters(els) {
  const still = reducedMotion() || !("IntersectionObserver" in window);
  els.forEach((el) => {
    const {
      countSep = "",
      countSuffix = "",
      countSrc,
      countField = "totalRuns",
    } = el.dataset;
    const fmt = (v) => formatCount(v, countSep, countSuffix);
    const ms = (parseFloat(el.dataset.countDuration) || 2) * 1000;
    let target = parseFloat(el.dataset.count) || 0;
    let shown = 0;
    let started = false;
    let cancel = null;
    const run = (from) => {
      if (cancel) cancel();
      cancel = animateCount(el, from, target, ms, fmt, (v) => {
        shown = v;
      });
    };
    if (countSrc) {
      getJSON(countSrc, +el.dataset.countTimeout || 8000).then((json) => {
        const v = json && json[countField];
        if (typeof v !== "number" || !Number.isFinite(v) || v === target)
          return;
        target = v;
        el.dataset.count = String(v);
        if (still || !started) {
          if (still) el.textContent = fmt(v);
          return;
        }
        run(shown); // CountUp.update(): continue from the current value to the new end
      });
    }
    if (still) return;
    el.textContent = fmt(0);
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        started = true;
        run(0);
      },
      { threshold: 1 },
    );
    io.observe(el);
  });
}

function catalog(root) {
  const grid = $("[data-catalog-grid]", root);
  const tpl = $("template[data-catalog-card]", root);
  const more = $("[data-catalog-more]", root);
  const total = $("[data-catalog-total]", root);
  const { src, technology, link = "" } = root.dataset;
  const timeout = +root.dataset.timeout || 8000;
  if (!grid || !tpl || !src || !technology) return;
  let size = 5;
  const load = async (n) => {
    const json = await getJSON(catalogURL(src, technology, n), timeout);
    if (!json || !Array.isArray(json.patterns)) return false; // keep the cards shown so far
    const count = json.totalCount | 0;
    if (!count) {
      root.hidden = true;
      return true;
    } // live renders nothing without designs
    grid.replaceChildren(
      ...json.patterns.map((p) =>
        fillCard(
          tpl.content.firstElementChild.cloneNode(true),
          toDesign(p),
          link,
        ),
      ),
    );
    if (total) total.textContent = String(count);
    if (more) more.hidden = n >= count;
    root.hidden = false;
    return true;
  };
  if (more) {
    more.addEventListener("click", async () => {
      size += 5;
      more.disabled = true;
      if (!(await load(size))) size -= 5;
      more.disabled = false;
    });
  }
  load(size);
}

$$("[data-island=\"data-widget\"]").forEach((root) => {
  if (root.dataset.widget === "catalog") catalog(root);
  else
    counters(root.matches("[data-count]") ? [root] : $$("[data-count]", root));
});
