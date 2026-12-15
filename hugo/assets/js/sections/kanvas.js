// /cloud-native-management/kanvas/ — Gatsby TeaserModal: open the teaser video when the URL has ?teaser=play.
(() => {
  const dialog = document.querySelector("[data-kanvas-teaser]");
  if (!dialog || typeof dialog.showModal !== "function") return;
  const frame = dialog.querySelector("iframe");
  const close = () => {
    dialog.close();
  };
  dialog.addEventListener("close", () => {
    if (frame) frame.removeAttribute("src");
  });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) close();
  });
  dialog
    .querySelector("[data-kanvas-teaser-close]")
    ?.addEventListener("click", close);
  if (new URLSearchParams(window.location.search).get("teaser") === "play") {
    if (frame && frame.dataset.src) frame.src = frame.dataset.src;
    dialog.showModal();
  }
})();

// "Choose Your Deployment Model" on ≤768px: Self-Hosted / Cloud tabs (WAI-ARIA tabs, same pattern as landscape.js).
// Without JS the tab list stays hidden and both panels show with their own headings.
document.querySelectorAll("[data-kanvas-tabs]").forEach((box) => {
  const list = box.querySelector('[role="tablist"]');
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      const n = {
        ArrowRight: i + 1,
        ArrowLeft: i - 1,
        Home: 0,
        End: tabs.length - 1,
      }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      select(tabs[(n + tabs.length) % tabs.length], true);
    });
  });
  box.querySelectorAll("[data-kanvas-tabs-title]").forEach((h) => {
    h.hidden = true;
  });
  list.hidden = false;
  select(
    tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0],
  );
});
