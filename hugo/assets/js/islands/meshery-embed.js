/* {{< meshery-embed >}} island: loads a Meshery design embed script (/embed-test/<file>.js) when its box nears the
   viewport, as @layer5/meshery-design-embed does on live. Each embed script is an ES module that draws into
   #embedded-design-<uuid> from a DOMContentLoaded listener. That event has already fired when the script arrives, so
   while an embed script is loading, DOMContentLoaded listeners registered after the fact run once, immediately.
   (The React component re-dispatches DOMContentLoaded on the whole document instead, which re-runs every earlier
   embed's listener and draws those designs twice on pages with several embeds.) */
import { whenVisible } from "./lib/dom.js";

let pending = 0;
const native = document.addEventListener;
function patch() {
  if (pending++) return;
  document.addEventListener = function addEventListener(type, fn, opts) {
    if (type === "DOMContentLoaded" && document.readyState !== "loading") {
      queueMicrotask(() =>
        typeof fn === "function"
          ? fn.call(document, new Event(type))
          : fn.handleEvent(new Event(type)),
      );
      return;
    }
    native.call(this, type, fn, opts);
  };
}
function unpatch() {
  if (--pending === 0) document.addEventListener = native;
}

whenVisible(
  "[data-meshery-embed]",
  (box) => {
    const canvas = box.querySelector(".l5-design-embed__canvas");
    const fallback = canvas.querySelector(".l5-design-embed__fallback");
    patch();
    const script = Object.assign(document.createElement("script"), {
      type: "module",
      src: box.dataset.mesheryEmbed,
    });
    script.addEventListener("load", () => {
      unpatch();
      fallback?.remove();
      box.classList.add("is-ready");
    });
    script.addEventListener("error", () => {
      unpatch();
      box.classList.add("is-failed");
    }); // the Layer5 Cloud link stays
    document.body.append(script);
  },
  "300px",
);
