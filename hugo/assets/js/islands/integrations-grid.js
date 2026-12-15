/* Homepage Integrations island (Gatsby: src/sections/Meshery/Meshery-integrations/IntegrationsGrid.js count=13).
   Markup: layouts/partials/sections/home/integrations.html.
   Lazy-loads the fingerprinted integration index from data-src on first interaction so initial HTML stays small. */
import {
  filterIntegrations,
  toggleCategory,
} from "./lib/integrations-filter.js";

function layoutHoneycomb(ul) {
  if (!ul) return;
  if (!ul.children.length) {
    ul.style.height = "";
    return;
  }
  const hex =
    parseFloat(getComputedStyle(ul).getPropertyValue("--hex-size")) || 150;
  ul.style.height = `${ul.children.length * hex * 1.3 + hex}px`;
  const top = ul.getBoundingClientRect().top;
  let bottom = 0;
  for (const li of ul.children) {
    bottom = Math.max(bottom, li.getBoundingClientRect().bottom - top);
  }
  ul.style.height = `${Math.ceil(bottom)}px`;
}

function makeHexItem(item) {
  const li = document.createElement("li");
  const hex = document.createElement("div");
  hex.className = `hexagon ${item.x ? "hexagon--inactive" : "hexagon--active"}`;

  const container = document.createElement("span");
  container.className = "integration-container";

  const addImg = (src, cls) => {
    const img = document.createElement("img");
    img.className = cls;
    img.src = src;
    img.alt = "";
    img.width = 70;
    img.height = 70;
    img.loading = "lazy";
    container.appendChild(img);
  };

  if (item.d) {
    addImg(item.i, "integration-icon themed-img__light");
    addImg(item.d, "integration-icon themed-img__dark");
  } else if (item.i) {
    addImg(item.i, "integration-icon");
  }

  const content = document.createElement("span");
  content.className = "integration-content";
  const title = document.createElement("span");
  title.className = "title";
  title.textContent = item.t;
  content.appendChild(title);
  container.appendChild(content);
  hex.appendChild(container);

  if (item.x) {
    li.appendChild(hex);
  } else {
    const a = document.createElement("a");
    a.href = item.u;
    a.appendChild(hex);
    li.appendChild(a);
  }
  return li;
}

document
  .querySelectorAll("[data-island=\"integrations-grid\"]")
  .forEach((root) => {
    const ul = root.querySelector("[data-ig-honeycomb]");
    const chips = [...root.querySelectorAll("button[data-ig-cat]")];
    const input = root.querySelector("[data-ig-search]");
    const form = root.querySelector("[data-ig-search-form]");
    const empty = root.querySelector("[data-ig-empty]");
    const src = root.dataset.src;
    const limit = Number(root.dataset.limit) || 13;

    if (!ul || !src) return;

    const initialItems = [...ul.children];
    const emptyTitle = empty?.querySelector(".honeycomb__empty-title");
    const emptyBody = emptyTitle?.nextElementSibling;
    const defaultEmptyTitle =
      emptyTitle?.textContent || "No matching integrations";
    const defaultEmptyBody = emptyBody?.textContent || "Try searching again.";
    let selected = new Set();
    let dataPromise = null;
    let renderSeq = 0;

    const showNotice = (visible, { isError = false } = {}) => {
      if (!empty) return;
      empty.hidden = !visible;
      if (!visible) {
        empty.removeAttribute("role");
        return;
      }
      empty.setAttribute("role", isError ? "alert" : "status");
      if (emptyTitle)
        emptyTitle.textContent = isError
          ? "Unable to load integrations"
          : defaultEmptyTitle;
      if (emptyBody)
        emptyBody.textContent = isError
          ? "Please try again."
          : defaultEmptyBody;
    };

    const loadData = () => {
      if (!dataPromise) {
        dataPromise = fetch(src)
          .then((res) =>
            res.ok
              ? res.json()
              : Promise.reject(new Error(`HTTP ${res.status}`)),
          )
          .catch(() => {
            dataPromise = null;
            return null;
          });
      }
      return dataPromise;
    };

    const syncChips = () => {
      chips.forEach((chip) => {
        const cat = chip.dataset.igCat;
        const on = cat ? selected.has(cat) : selected.size === 0;
        chip.classList.toggle("selected", on);
        chip.setAttribute("aria-pressed", String(on));
      });
    };

    const render = async () => {
      const seq = ++renderSeq;
      const q = input ? input.value.trim() : "";
      root.classList.toggle("home-integrations--searching", !!q);
      syncChips();

      if (!q && selected.size === 0) {
        ul.replaceChildren(...initialItems);
        showNotice(false);
        layoutHoneycomb(ul);
        return;
      }

      const items = await loadData();
      if (seq !== renderSeq) return;
      if (!items) {
        ul.replaceChildren();
        layoutHoneycomb(ul);
        showNotice(true, { isError: true });
        return;
      }

      const results = filterIntegrations(items, { query: q, selected, limit });
      ul.replaceChildren(...results.map(makeHexItem));
      showNotice(results.length === 0);
      layoutHoneycomb(ul);
    };

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        selected = toggleCategory(selected, chip.dataset.igCat);
        render();
      });
    });

    if (input) {
      let timer;
      input.addEventListener("input", () => {
        clearTimeout(timer);
        timer = setTimeout(render, 250);
      });
    }

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      input?.focus();
      render();
    });
  });
