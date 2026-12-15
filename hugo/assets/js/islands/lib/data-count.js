/* Count-up for the "data-widget" island: the react-countup / countUp.js 2 animation live uses (reusecore/Counter),
   without React. Pure helpers (countAt, formatCount) are unit tested in scripts/test/data-widget.test.mjs. */

/* countUp.js easeOutExpo: t elapsed ms, b start, c change, d duration ms. */
export const easeOutExpo = (t, b, c, d) =>
  (c * (-Math.pow(2, (-10 * t) / d) + 1) * 1024) / 1023 + b;

/* Value shown `elapsed` ms into a count from `from` to `to` over `duration` ms. countUp.js "smart easing": a change
   larger than 999 runs linearly to within 333 of the end in the first half, then eases out over the second half. */
export function countAt(elapsed, from, to, duration) {
  if (duration <= 0 || elapsed >= duration) return to;
  const span = to - from;
  const clamp = (v) => (span >= 0 ? Math.min(v, to) : Math.max(v, to));
  if (Math.abs(span) > 999) {
    const half = duration / 2;
    const mid = to - Math.sign(span) * 333;
    if (elapsed < half) return from + (mid - from) * (elapsed / half);
    return clamp(easeOutExpo(elapsed - half, mid, to - mid, half));
  }
  return clamp(easeOutExpo(elapsed, from, span, duration));
}

/* "161614" -> "161,614" (+ suffix), like CountUp with separator "," and no decimals. */
export function formatCount(n, sep = "", suffix = "") {
  const s = String(Math.round(Math.abs(n))).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    sep,
  );
  return `${n < 0 ? "-" : ""}${s}${suffix}`;
}

/* Animates el's text from `from` to `to`; returns a cancel function. onFrame(value) sees every frame's value. */
export function animateCount(el, from, to, durationMs, fmt, onFrame) {
  let start = null;
  let raf = 0;
  const step = (now) => {
    if (start === null) start = now;
    const v = countAt(now - start, from, to, durationMs);
    el.textContent = fmt(v);
    if (onFrame) onFrame(v);
    if (now - start < durationMs) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}
