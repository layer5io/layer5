/* Site search (P4 search, replaces js-search). Loaded on the first open of #search-dialog by the opener in main.js
   ("/", Ctrl/Cmd+K, [data-search-open]); never on page load. Queries the Pagefind index (`make index`, CI) through
   its JS API with our own UI: results are plain links, so Tab / Enter / middle-click work natively, and the arrow
   keys move between the input and the results. The status line (role=status) announces every result count.
   Markup and data-* config: layouts/partials/search-dialog.html. Styles: assets/css/islands/search.css. */
import { $, base } from "./lib/dom.js";
import { cleanExcerpt, statusText, sectionCounts } from "./lib/search-utils.js";

const PAGE = 10;
const dlg = $("#search-dialog");

if (dlg && !dlg.dataset.ready) {
  dlg.dataset.ready = "1";
  const input = $("#sd-input", dlg);
  const list = $("#sd-results", dlg);
  const status = $("#sd-status", dlg);
  const chips = $("[data-sd-filters]", dlg);
  const more = $("[data-sd-more]", dlg);
  const bundle = dlg.dataset.bundle || `${base}pagefind/`;
  let pf;
  let results = [];
  let shown = 0;
  let section = "";
  let run = 0;

  const say = (text) => {
    status.textContent = text;
  };

  const load = () =>
    pf ||
    (pf = import(/* @vite-ignore */ `${bundle}pagefind.js`).then(async (m) => {
      await m.options({ baseUrl: base, excerptLength: 24 });
      await m.filters(); // loads the filter index, so results carry per-section counts
      return m;
    }));

  const item = (d) => {
    const li = document.createElement("li");
    li.className = "sd__item";
    const a = document.createElement("a");
    a.className = "sd__link";
    a.href = d.url;
    const label = (d.filters.section || [])[0];
    const title = document.createElement("span");
    title.className = "sd__title";
    title.textContent = d.meta.title || d.url;
    a.append(title);
    if (label) {
      const tag = document.createElement("span");
      tag.className = "sd__tag";
      tag.textContent = label;
      a.append(tag);
    }
    const ex = document.createElement("span");
    ex.className = "sd__excerpt";
    ex.innerHTML = cleanExcerpt(d.excerpt);
    a.append(ex);
    li.append(a);
    return li;
  };

  const showMore = async (id) => {
    const batch = await Promise.all(
      results.slice(shown, shown + PAGE).map((r) => r.data()),
    );
    if (id !== run) return;
    list.append(...batch.map(item));
    shown += batch.length;
    more.hidden = shown >= results.length;
  };

  const renderChips = (counts) => {
    chips.replaceChildren();
    const all = [["", "All", counts.total]].concat(counts.sections);
    all.forEach(([value, label, n]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sd__chip";
      b.dataset.section = value;
      b.setAttribute("aria-pressed", String(value === section));
      b.textContent = `${label} (${n})`;
      chips.append(b);
    });
    chips.hidden = counts.sections.length < 2 && !section;
  };

  const search = async () => {
    const id = ++run;
    const q = input.value.trim();
    if (!q) {
      results = [];
      shown = 0;
      list.replaceChildren();
      more.hidden = true;
      chips.hidden = true;
      say(statusText("", 0));
      return;
    }
    let m;
    try {
      m = await load();
    } catch (_) {
      say("Search is not available: the search index was not found.");
      return;
    }
    // One query for the per-section counts (no filter), one for the list when a section is selected.
    const res = await m.debouncedSearch(q, {}, 200);
    if (res === null || id !== run) return;
    const filtered = section
      ? await m.search(q, { filters: { section } })
      : res;
    if (id !== run) return;
    results = filtered.results;
    shown = 0;
    list.replaceChildren();
    renderChips(sectionCounts(res.filters, res.results.length));
    await showMore(id);
    if (id === run) say(statusText(q, results.length, section));
  };

  const links = () => [...list.querySelectorAll(".sd__link")];

  input.addEventListener("input", search);
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && links().length) {
      e.preventDefault();
      links()[0].focus();
    }
    if (e.key === "Enter") {
      e.preventDefault();
      links()[0]?.click();
    }
    // A type=search field clears itself on Esc instead of letting the dialog close; close it like everywhere else.
    if (e.key === "Escape") {
      e.preventDefault();
      dlg.close();
    }
  });
  list.addEventListener("keydown", (e) => {
    const all = links();
    const i = all.indexOf(document.activeElement);
    if (i < 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      (all[i + 1] || (more.hidden ? all[i] : more)).focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      (all[i - 1] || input).focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      all[0].focus();
    } else if (e.key === "End") {
      e.preventDefault();
      all[all.length - 1].focus();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey)
      input.focus();
  });
  chips.addEventListener("click", (e) => {
    const b = e.target.closest("[data-section]");
    if (!b) return;
    section = b.dataset.section;
    search();
  });
  more.addEventListener("click", async () => {
    const first = shown;
    await showMore(run);
    links()[first]?.focus();
  });
  list.addEventListener("click", (e) => {
    if (e.target.closest("a") && !e.ctrlKey && !e.metaKey && !e.shiftKey)
      dlg.close();
  });
  dlg
    .querySelector("[data-search-close]")
    .addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close();
  });

  // Start fetching the index now; the dialog is already open and the input may hold text typed while this loaded.
  load().catch(() => {});
  if (input.value.trim()) search();
  else say(statusText("", 0));
}
