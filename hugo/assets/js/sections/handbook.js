/* Handbook pages (layouts/handbook/*). Progressive enhancement only: everything works without this file.
   - FAQ accordion: one item open at a time, like react-accessible-accordion (allowMultipleExpanded=false).
   - Mobile nav toggle: keep the checkbox's accessible name in sync with its state. */
(() => {
  document.querySelectorAll("[data-hb-accordion]").forEach((acc) => {
    acc.addEventListener(
      "toggle",
      (e) => {
        if (!e.target.open) return;
        acc.querySelectorAll("details[open]").forEach((d) => {
          if (d !== e.target) d.open = false;
        });
      },
      true,
    );
  });
  const check = document.getElementById("hb-toc-check");
  if (check) {
    const sync = () =>
      check.setAttribute(
        "aria-label",
        check.checked
          ? "Collapse table of contents"
          : "Expand table of contents",
      );
    check.addEventListener("change", sync);
    sync();
  }
})();
