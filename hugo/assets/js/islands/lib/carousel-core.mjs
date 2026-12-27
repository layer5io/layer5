/* Pure carousel math for assets/js/islands/carousel.js (no DOM, unit-tested in scripts/test/carousel.test.mjs). */

/* Scroll stops of a scroll-snap track. targets[i] is the scrollLeft that brings slide i into place (start or center
   aligned); max is scrollWidth - clientWidth. Slides past the end share the end stop, like react-slick's last page
   with infinite: false (e.g. 8 slides, 3 visible → 6 stops). Returns [{ i, t }], one per distinct stop. */
export function stops(targets, max, eps = 2) {
  const out = [];
  for (let i = 0; i < targets.length; i += 1) {
    const t = Math.max(0, Math.min(targets[i], max));
    if (out.length && t <= out[out.length - 1].t + eps) continue;
    out.push({ i, t });
  }
  return out.length ? out : [{ i: 0, t: 0 }];
}

/* Index (into stops) of the stop nearest to scroll position x. */
export function nearest(list, x) {
  let best = 0;
  for (let k = 1; k < list.length; k += 1) if (Math.abs(list[k].t - x) < Math.abs(list[best].t - x)) best = k;
  return best;
}

/* Next index after moving by delta among count positions: wraps when loop, else clamps. */
export function step(cur, delta, count, loop) {
  const n = cur + delta;
  if (loop) return ((n % count) + count) % count;
  return Math.max(0, Math.min(count - 1, n));
}

/* Direction of a completed pointer swipe (1 = next, -1 = previous, 0 = ignore small moves and vertical drags). */
export function swipeStep(dx, dy, threshold = 25) {
  return Math.abs(dx) > threshold && Math.abs(dx) > Math.abs(dy)
    ? dx < 0
      ? 1
      : -1
    : 0;
}

/* Stack ("cards") offset of slide i when slide active is on top: 0 = top, 1 = next card behind it, … */
export const stackOffset = (i, active, count) => ((i - active) % count + count) % count;

/* Data-attribute milliseconds ("2000") → number; anything else → 0 (no autoplay). */
export const ms = (v) => (/^\d+$/.test(String(v || "").trim()) ? Number(v) : 0);

/* Cubic ease-in-out matching react-slick CSS ease progression (0 → 1). */
export const easeInOutCubic = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);
