/* Meshery getting-started terminal (Gatsby components/Animated-steps-list, Animated-terminal, Framed-terminal).
   Until the page is scrolled 300px the hero terminal loops its blinking-cursor frames every frameLength ms; after that
   the terminal of the step in view (assets/js/sections/meshery-getting-started.js picks it) "types" its lines as the
   page scrolls, by the same scroll breakpoints as Gatsby. Frame data: data/meshery/getting_started_terminal.json.
   The server renders each terminal's last frame, which is also what reduced motion keeps. */
import { $, $$, reducedMotion } from "./lib/dom.js";
import { framedLines, scrollFrame } from "./lib/media.js";

const root = $("[data-island=\"animated-terminal\"]");
let data = null;
try {
  data = JSON.parse($("script[data-terminal-frames]", root).textContent);
} catch {
  /* no data: stay static */
}

if (root && data && !reducedMotion()) {
  const states = [data.hero, ...data.steps];
  const terms = $$(".mshr-terminal", root);
  const marks = $$(".mshr-steps__indicator li", root);
  const esc = (s) =>
    String(s).replace(
      /[&<>]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c],
    );
  const draw = (t, frame) => {
    const code = terms[t] && $(".mshr-terminal__code", terms[t]);
    if (!code) return;
    code.innerHTML = framedLines(states[t].lines, frame)
      .map((l) => {
        const text = String(l.code ?? "");
        const lead = text.startsWith("\n") ? "<br>" : "";
        return `<pre class="${l.short ? "short " : ""}${l.color || "blue"}">${lead}${"  ".repeat(l.indent || 0)}${esc(text.replace(/^\n/, ""))}</pre>`;
      })
      .join("");
  };

  // Hero terminal: loop its frames (frameLength ms each) while it is the one showing.
  let heroFrame = 0;
  terms[0]?.setAttribute("data-animating", "");
  setInterval(() => {
    if (window.scrollY > 300 || document.hidden) return;
    heroFrame += 1;
    draw(0, heroFrame);
  }, states[0].frameLength || 100);

  // Step terminals: the frame follows the scroll position.
  let key = "";
  let raf = 0;
  const update = () => {
    raf = 0;
    if (window.scrollY <= 300) {
      key = "";
      return;
    }
    const t =
      Math.max(
        0,
        marks.findIndex((m) => m.classList.contains("active")),
      ) + 1;
    if (!states[t]) return;
    const frame = scrollFrame(states[t].lines, t, window.scrollY);
    const k = `${t}:${Math.floor(frame)}`;
    if (k === key) return;
    key = k;
    draw(t, frame);
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  window.addEventListener("scroll", schedule, { passive: true });
  // The step in view changes from an IntersectionObserver callback, which can land after the last scroll frame.
  new MutationObserver(schedule).observe($(".mshr-steps__indicator", root), {
    attributes: true,
    subtree: true,
    attributeFilter: ["class"],
  });
  update();
}
