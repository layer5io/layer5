// Legal side navigation: on narrow screens the page list collapses behind a toggle (Gatsby legal-navigation/index.js).
(() => {
  const btn = document.querySelector(".legal-toc__toggle");
  const list = document.getElementById("legal-toc-list");
  if (!btn || !list) return;
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute(
      "aria-label",
      open ? "Hide legal pages" : "Show legal pages",
    );
    list.classList.toggle("is-open", open);
  });
})();
