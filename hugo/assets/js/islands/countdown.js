/* Countdown (react-countdown): <time data-island="countdown" datetime="<ISO date>">static text</time>, written by the
   {{< countdown >}} shortcode, counts down to its datetime once per second (DD:HH:MM:SS like react-countdown's default
   renderer) and fires a "countdown:done" event at zero. The server renders the static text (the no-JS view).
   The quiz island uses startCountdown(el, target, onDone, 'ms') for its 3-minute m:ss timer. */
import { $$ } from "./lib/dom.js";
import { formatCountdown } from "./lib/media.js";

export function startCountdown(el, target, onDone, style = "dhms") {
  let id = 0;
  const tick = () => {
    const left = target - Date.now();
    el.textContent = formatCountdown(left, style);
    if (left > 0) return true;
    clearInterval(id);
    el.dispatchEvent(new CustomEvent("countdown:done", { bubbles: true }));
    if (onDone) onDone();
    return false;
  };
  if (tick()) id = setInterval(tick, 1000);
  return () => clearInterval(id);
}

$$("[data-island=\"countdown\"][datetime]").forEach((el) => {
  const target = Date.parse(el.getAttribute("datetime"));
  if (!Number.isNaN(target)) startCountdown(el, target);
});
