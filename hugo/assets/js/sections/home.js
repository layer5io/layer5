/* home.js: home page behavior (layouts/index.html). Vanilla, small; carousels and players are Phase 4 islands. */
(() => {
  /* Honeycomb (Gatsby Meshery-integrations/Honeycomb): the float + shape-outside stagger needs the list's real
     height, so grow it, measure the hexagons, then shrink it to fit. Without JS the hexagons form a plain grid. */
  const grid = document.querySelector(".honeycomb__grid");
  const layout = () => {
    if (!grid || !grid.children.length) return;
    const hex =
      parseFloat(getComputedStyle(grid).getPropertyValue("--hex-size")) || 150;
    grid.style.height = `${grid.children.length * hex * 1.3 + hex}px`;
    const top = grid.getBoundingClientRect().top;
    let bottom = 0;
    for (const li of grid.children)
      bottom = Math.max(bottom, li.getBoundingClientRect().bottom - top);
    grid.style.height = `${Math.ceil(bottom)}px`;
  };
  if (grid) {
    layout();
    let t;
    addEventListener("resize", () => {
      clearTimeout(t);
      t = setTimeout(layout, 150);
    });
  }

  /* Category chip arrows: scroll the chip row. */
  document.querySelectorAll("[data-scroll-target]").forEach((btn) => {
    const row = document.getElementById(btn.dataset.scrollTarget);
    if (!row) return;
    const sync = () =>
      document
        .querySelectorAll(`[data-scroll-target="${row.id}"]`)
        .forEach((b) => {
          b.disabled =
            +b.dataset.scrollDir < 0
              ? row.scrollLeft <= 0
              : row.scrollLeft + row.clientWidth >= row.scrollWidth - 1;
        });
    btn.addEventListener("click", () =>
      row.scrollBy({ left: +btn.dataset.scrollDir * row.clientWidth * 0.6 }),
    );
    row.addEventListener("scroll", sync, { passive: true });
    sync();
  });

  /* Corner popup (Gatsby Corner-popup): once per browser, 8 s after the first home page view. */
  const popup = document.querySelector("[data-corner-popup]");
  if (popup) {
    let seen = true;
    try {
      seen = !!localStorage.getItem("showPopup");
      if (!seen) localStorage.setItem("showPopup", "true");
    } catch {
      /* storage blocked: skip */
    }
    if (!seen)
      setTimeout(() => {
        popup.hidden = false;
      }, 8000);
    popup
      .querySelector("[data-corner-popup-close]")
      ?.addEventListener("click", () => {
        popup.hidden = true;
      });
  }
})();
