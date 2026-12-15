/* /service-mesh-landscape/ (layouts/page/landscape.html): tabs (react-tabs), table search + sort (react-table),
   and the timeline "show more" button (react-vertical-timeline-component). Vanilla, no dependencies. */
(() => {
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Tabs: click + arrow keys (WAI-ARIA tabs pattern).
  $$("[data-landscape-tabs]").forEach((box) => {
    const list = box.querySelector('[role="tablist"]');
    const tabs = $$('[role="tab"]', list);
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.classList.toggle("is-selected", on);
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
  });

  // Tables: global search across all cells, and click-to-sort headers (asc → desc → original order).
  $$("[data-landscape-table]").forEach((table) => {
    const body = table.tBodies[0];
    const empty = body.querySelector(".landscape-empty");
    const rows = $$("tr", body).filter((r) => r !== empty);
    const text = (cell) =>
      cell
        ? cell.textContent.trim() ||
          cell.querySelector("img,svg")?.getAttribute("alt") ||
          cell.querySelector("svg")?.getAttribute("aria-label") ||
          ""
        : "";
    const search = table.querySelector("[data-landscape-search]");
    const filter = () => {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      rows.forEach((r) => {
        const hit =
          !q || $$("td", r).some((c) => text(c).toLowerCase().includes(q));
        r.hidden = !hit;
        if (hit) shown++;
      });
      empty.hidden = shown > 0;
    };
    let timer;
    search?.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(filter, 200);
    });

    const headers = $$("thead tr:first-child th", table);
    headers.forEach((th, col) => {
      th.querySelector("[data-sort]")?.addEventListener("click", () => {
        const next = {
          none: "ascending",
          ascending: "descending",
          descending: "none",
        }[th.getAttribute("aria-sort") || "none"];
        headers.forEach((h) => h.setAttribute("aria-sort", "none"));
        th.setAttribute("aria-sort", next);
        const sorted =
          next === "none"
            ? rows
            : [...rows].sort((a, b) => {
                const r = text(a.cells[col]).localeCompare(
                  text(b.cells[col]),
                  undefined,
                  { numeric: true, sensitivity: "base" },
                );
                return next === "ascending" ? r : -r;
              });
        sorted.forEach((r) => body.insertBefore(r, empty));
      });
    });
  });

  // Timeline: reveal the older meshes and hide the button.
  $$("[data-landscape-timeline]").forEach((tl) => {
    const btn = tl.querySelector("[data-timeline-toggle]");
    btn?.addEventListener("click", () => {
      $$("[data-timeline-more]", tl).forEach((el) => {
        el.hidden = false;
      });
      tl.querySelector("[data-timeline-toggle-wrap]").hidden = true;
      tl.querySelector("[data-timeline-more] h3")?.setAttribute(
        "tabindex",
        "-1",
      );
      tl.querySelector("[data-timeline-more] h3")?.focus({
        preventScroll: true,
      });
    });
  });
})();
