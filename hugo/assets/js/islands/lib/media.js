/* Pure helpers for the media and motion islands (video, lightbox, countdown, quiz, animated-terminal).
   No DOM access at import time, so scripts/test/media.test.mjs can import them in Node. */

/* ---- video ---- */
export const embedUrl = (id, start) =>
  `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1${start ? `&start=${+start}` : ""}`;

/* ---- lightbox ---- */
const IMAGE_URL = /\.(avif|gif|jpe?g|png|svg|webp)(\?.*)?$/i;

/* Largest candidate of a srcset ("a.webp 480w, b.webp 960w"), else null. */
export function largestSrc(srcset) {
  let best = null;
  let bestW = -1;
  (srcset || "").split(/,\s+/).forEach((part) => {
    const [url, d] = part.trim().split(/\s+/);
    const w = d ? parseFloat(d) * (d.endsWith("x") ? 1000 : 1) : 1;
    if (url && w > bestW) {
      best = url;
      bestW = w;
    }
  });
  return best;
}

/* The URL a gallery image shows, or null when the image is not a gallery item: decorative/hidden images and images
   inside links to pages (those keep their link). An image linked to an image file shows the linked file. */
export function itemSource(img) {
  if (
    img.getAttribute("role") === "presentation" ||
    img.closest('[aria-hidden="true"], button, dialog')
  )
    return null;
  const link = img.closest("a[href]");
  if (link) return IMAGE_URL.test(link.getAttribute("href")) ? link.href : null;
  return (
    largestSrc(img.getAttribute("srcset")) || img.currentSrc || img.src || null
  );
}

/* Index after a step of `delta` in a gallery of `n`, wrapping around. */
export const wrapIndex = (i, delta, n) => (n ? (((i + delta) % n) + n) % n : 0);

/* ---- countdown ---- */
/* Remaining time. 'dhms' = react-countdown's default renderer (DD:HH:MM:SS, zero-padded); 'ms' = the quiz timer's
   custom renderer ({minutes}:{seconds}, seconds zero-padded here). Never negative. */
export function formatCountdown(ms, style = "dhms") {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const pad = (n) => String(n).padStart(2, "0");
  if (style === "ms") return `${Math.floor(s / 60)}:${pad(s % 60)}`;
  return [
    Math.floor(s / 86400),
    Math.floor(s / 3600) % 24,
    Math.floor(s / 60) % 60,
    s % 60,
  ]
    .map(pad)
    .join(":");
}

/* ---- quiz (QuizModal/quiz-component.js) ---- */
/* answers: { [questionIndex]: answerIndex }. Score is the percentage of questions answered correctly. */
export function quizResult(questions, answers) {
  const total = questions.length;
  const correct = questions.filter(
    (q, i) => answers[i] !== undefined && +answers[i] === +q.correct,
  ).length;
  return {
    total,
    correct,
    incorrect: total - correct,
    score: total ? (correct / total) * 100 : 0,
  };
}

/* ---- animated terminal (components/Animated-terminal, Framed-terminal, Animated-steps-list) ---- */
const lineFrames = (line) =>
  (Array.isArray(line.code) ? line.code.length : 1) * (line.frames || 1);
export const totalFrames = (lines) =>
  lines.reduce((n, l) => n + lineFrames(l), 0);

/* The lines a terminal shows at `frame` (loops past the end), each { code, color, indent, short }. */
export function framedLines(lines, frame) {
  const active = frame % totalFrames(lines);
  let before = 0;
  const out = [];
  lines.forEach((line) => {
    const left = active - before;
    if (left >= 0) {
      const code = Array.isArray(line.code)
        ? line.code[
            Math.min(line.code.length - 1, Math.floor(left / line.frames))
          ]
        : line.code;
      out.push({
        code,
        color: line.color,
        indent: line.indent,
        short: line.short,
      });
    }
    before += lineFrames(line);
  });
  return out;
}

/* Scroll-linked frame of step terminal `index` (Animated-steps-list calculateCurrentFrame). */
const BREAKPOINTS = [0, 300, 800, 1300, 1700];
const BOTTOM_PADDING = [0, 180, 180, 50];
export function scrollFrame(lines, index, scrollY) {
  const span =
    BREAKPOINTS[index + 1] - BREAKPOINTS[index] - BOTTOM_PADDING[index];
  const pct = Math.min((scrollY - BREAKPOINTS[index]) / span, 1);
  const frame = Math.max(0, pct * (totalFrames(lines) - 1));
  return Number.isNaN(frame) ? totalFrames(lines) - 1 : frame; // steps past the last breakpoint show their last frame
}
