/* Island for the hand-written Sistent pages (no React):
   - [data-sp-copy] token buttons (port of src/components/CopyValue): copy on click, tooltip text
     "Click to copy to clipboard" → "Copied" / "Copy failed" for 2 s (live COPY_FEEDBACK_MS).
   - [data-sp-filter] component search on /projects/sistent/components/ (live: SearchBox + useDataList, 500 ms debounce). */
import { $, $$ } from "../lib/dom.js";
import { matchesQuery, copyText } from "../lib/sistent-pages.js";

const IDLE = "Click to copy to clipboard";
const FEEDBACK_MS = 2000;

document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-sp-copy]");
  if (!btn) return;
  const wrap = btn.closest(".sp-copy");
  const tip = wrap && $(".sp-copy__tip", wrap);
  let state = "copied";
  try {
    await copyText(btn.dataset.spCopy);
  } catch (err) {
    console.error("CopyValue: failed to copy value to clipboard", err);
    state = "failed";
  }
  if (!wrap) return;
  wrap.dataset.state = state;
  if (tip) tip.textContent = state === "copied" ? "Copied" : "Copy failed";
  clearTimeout(wrap._spTimer);
  wrap._spTimer = setTimeout(() => {
    delete wrap.dataset.state;
    if (tip) tip.textContent = IDLE;
  }, FEEDBACK_MS);
});

$$("[data-sp-filter]").forEach((root) => {
  const input = $("[data-sp-filter-input]", root);
  const items = $$("[data-sp-filter-item]", root);
  if (!input) return;
  let timer;
  const apply = () =>
    items.forEach((el) => {
      el.hidden = !matchesQuery(el.dataset.name, input.value);
    });
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(apply, 500);
  });
  $("[data-sp-filter-focus]", root)?.addEventListener("click", (e) => {
    e.preventDefault();
    input.focus();
  });
});
