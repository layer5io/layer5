/* Inline quote (Gatsby components/Inline-quotes): the gradient border flips to the opposite corner while the quote is
   at least half in view (react-intersection-observer, threshold 0.5, not once). The border-image transition is in
   solutions-devrel-quotes.css; reduced motion keeps the swap but drops the transition (motion.css). */
import { $$ } from "./lib/dom.js";

const boxes = $$("[data-island=\"inline-quote\"] .sq-quote__box");
if (boxes.length && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) =>
        e.target.classList.toggle("is-inview", e.isIntersecting),
      ),
    { threshold: 0.5 },
  );
  boxes.forEach((b) => io.observe(b));
}
