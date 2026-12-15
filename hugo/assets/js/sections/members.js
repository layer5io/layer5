/* Members directory filter (P3-05): the react-select multi-select of src/pages/community/members.js, in vanilla JS.
   Markup: layouts/partials/sections/members/filter.html. Cards: [data-filter-item] with data-filter-status and
   data-filter-tags. Rule (Members-grid/MemberList.js): a member is shown when EVERY selected value matches —
   "all" always matches, a status matches data-filter-status, anything else must be in data-filter-tags.
   Picking a status option ([data-filter-exclusive]) drops the other status options. */
(() => {
  const root = document.querySelector('[data-filter-root="members"]');
  const box = root && root.querySelector("[data-members-filter]");
  if (!box) return;
  const values = box.querySelector("[data-filter-values]");
  const menu = box.querySelector("[data-filter-menu]");
  const toggle = box.querySelector("[data-filter-toggle]");
  const clear = box.querySelector("[data-filter-clear]");
  const options = [...menu.querySelectorAll("[data-filter-option]")];
  const items = [...root.querySelectorAll("[data-filter-item]")];
  const count = root.querySelector("[data-filter-count]");
  const empty = root.querySelector("[data-filter-empty]");
  const statuses = new Set(
    options
      .filter((o) => o.hasAttribute("data-filter-exclusive"))
      .map((o) => o.dataset.filterOption),
  );
  const byValue = new Map(options.map((o) => [o.dataset.filterOption, o]));
  let selected = [...values.querySelectorAll("[data-value]")].map(
    (li) => li.dataset.value,
  );
  const chipTemplate = values.querySelector("[data-value]")?.cloneNode(true);

  const chip = (value) => {
    const o = byValue.get(value);
    const label = o.dataset.label;
    let li;
    if (chipTemplate) {
      li = chipTemplate.cloneNode(true);
    } else {
      li = document.createElement("li");
      li.innerHTML =
        '<span class="members-filter__value-label"></span><button type="button" class="members-filter__remove" data-filter-remove>×</button>';
    }
    li.className =
      "members-filter__value" +
      (o.dataset.icon ? "" : " members-filter__value--noicon");
    li.dataset.value = value;
    li.style.removeProperty("--icon");
    if (o.dataset.icon)
      li.style.setProperty("--icon", `url('${o.dataset.icon}')`);
    li.querySelector(".members-filter__value-label").textContent = label;
    li.querySelector("[data-filter-remove]").setAttribute(
      "aria-label",
      `Remove ${label}`,
    );
    return li;
  };

  const matches = (el, v) =>
    v === "all" ||
    (statuses.has(v)
      ? el.dataset.filterStatus === v
      : el.dataset.filterTags.split(" ").includes(v));

  const render = () => {
    if (selected.length) {
      values.replaceChildren(...selected.map(chip));
    } else {
      const ph = document.createElement("li");
      ph.className = "members-filter__placeholder";
      ph.setAttribute("aria-hidden", "true");
      ph.textContent = "Select...";
      values.replaceChildren(ph);
    }
    options.forEach((o) => {
      o.hidden = selected.includes(o.dataset.filterOption);
    });
    clear.hidden = selected.length === 0;
    let n = 0;
    items.forEach((el) => {
      const ok = selected.every((v) => matches(el, v));
      el.hidden = !ok;
      if (ok) n++;
    });
    if (count) count.textContent = n;
    if (empty) empty.hidden = n !== 0;
  };

  const open = (state) => {
    menu.hidden = !state;
    box.classList.toggle("is-open", state);
    toggle.setAttribute("aria-expanded", String(state));
  };

  const pick = (value) => {
    if (statuses.has(value))
      selected = selected.filter((v) => !statuses.has(v));
    selected.push(value);
    render();
  };

  box.querySelector("[data-filter-control]").addEventListener("click", (e) => {
    const remove = e.target.closest("[data-filter-remove]");
    if (remove) {
      const v = remove.closest("[data-value]").dataset.value;
      selected = selected.filter((x) => x !== v);
      render();
      toggle.focus();
      return;
    }
    if (e.target.closest("[data-filter-clear]")) {
      selected = [];
      render();
      toggle.focus();
      return;
    }
    open(menu.hidden);
    if (!menu.hidden) options.find((o) => !o.hidden)?.focus();
  });

  menu.addEventListener("click", (e) => {
    const o = e.target.closest("[data-filter-option]");
    if (!o) return;
    pick(o.dataset.filterOption);
    open(false);
    toggle.focus();
  });

  menu.addEventListener("keydown", (e) => {
    const visible = options.filter((o) => !o.hidden);
    const i = visible.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next =
        visible[
          (i + (e.key === "ArrowDown" ? 1 : -1) + visible.length) %
            visible.length
        ];
      next?.focus();
    } else if (e.key === "Escape") {
      open(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", (e) => {
    if (!box.contains(e.target)) open(false);
  });
  box.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !box.contains(e.relatedTarget)) open(false);
  });
})();
