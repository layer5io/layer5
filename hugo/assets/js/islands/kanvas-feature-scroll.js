/* Kanvas Design / Operate / Collaborate panels (Gatsby FeaturesSection + useGsapTimeline, GSAP ScrollTrigger):
   from 992px the panel pins 96px below the top of the viewport for its own height + 96px of scrolling, while its feature
   list scrolls up by yPercent (-300%, Visualizer -100%) with a power1.inOut ease and a short scrub lag. The feature
   whose text is 40% in view is active: its text fades in and the diagram cross-fades to its frame.
   Without GSAP: position: sticky + a spacer element (the pin spacer) and a transform driven by the scroll position.
   Reduced motion: the list follows the scroll directly (no lag) and nothing fades. */
import { $$, reducedMotion } from "./lib/dom.js";

const PIN_TOP = 96;
const desktop = window.matchMedia("(min-width: 992px)");
const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2); // power1.inOut

function setup(sec) {
  const pin = sec.querySelector(".kanvas-fs__container");
  const list = sec.querySelector(".kanvas-fs__features");
  if (!pin || !list) return;
  const yPercent = sec.classList.contains("kanvas-fs--visualizer")
    ? -100
    : -300;
  const texts = $$(".kanvas-fs__text", sec);
  const frames = $$(".kanvas-fs__frames .kanvas-fs__frame", sec);
  const avatars = $$(".kanvas-fs__avatars .kanvas-fs__frame", sec);
  const inView = texts.map(() => false);
  let active = 0;
  let dist = 0;
  let shown = 0; // current (smoothed) progress
  let raf = 0;
  let last = 0;
  // The pin spacer: sticky only travels inside its parent's content box, so the extra scroll length is an element.
  const spacer = document.createElement("div");
  spacer.className = "kanvas-fs__spacer";
  spacer.setAttribute("aria-hidden", "true");

  const showFrames = (set) =>
    set.forEach((f, i) =>
      f.classList.toggle("is-active", i === Math.min(active, set.length - 1)),
    );
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        inView[texts.indexOf(e.target)] = e.isIntersecting;
        e.target.classList.toggle("is-in-view", e.isIntersecting);
      });
      const i = inView.lastIndexOf(true);
      if (i !== -1 && i !== active) {
        active = i;
        showFrames(frames);
        showFrames(avatars);
      }
    },
    { threshold: 0.4 },
  );

  const target = () => {
    const p = (PIN_TOP - sec.getBoundingClientRect().top) / dist;
    return ease(Math.min(1, Math.max(0, p)));
  };
  const paint = () => {
    list.style.transform = `translate3d(0, ${(shown * yPercent).toFixed(3)}%, 0)`;
  };
  const frame = (now) => {
    raf = 0;
    const t = target();
    const dt = Math.min(0.1, (now - (last || now)) / 1000);
    last = now;
    shown = reducedMotion()
      ? t
      : shown + (t - shown) * (1 - Math.exp(-dt / 0.35));
    if (Math.abs(t - shown) < 0.0005) shown = t;
    paint();
    if (shown !== t) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const measure = () => {
    dist = pin.offsetHeight + PIN_TOP;
    spacer.style.height = `${dist}px`;
    onScroll();
  };

  const on = () => {
    sec.classList.add("is-pinned");
    pin.after(spacer);
    texts.forEach((t) => io.observe(t));
    measure();
    shown = target();
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
  };
  const off = () => {
    sec.classList.remove("is-pinned");
    io.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", measure);
    cancelAnimationFrame(raf);
    raf = 0;
    spacer.remove();
    list.style.transform = "";
  };
  const apply = () => (desktop.matches ? on() : off());
  desktop.addEventListener("change", apply);
  apply();
}

$$("[data-island=\"kanvas-feature-scroll\"]").forEach(setup);
