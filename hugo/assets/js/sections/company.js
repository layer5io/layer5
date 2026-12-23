// Company pages.
// Contact (/company/contact/): the "Contact" card reveals the contact form (Gatsby sections/Company/Contact).
(() => {
  const btn = document.querySelector(".contact-page__toggle");
  const form = document.getElementById("contact-form");
  if (!btn || !form) return;
  form.hidden = true; // visible without JS
  btn.addEventListener("click", () => {
    form.hidden = !form.hidden;
    btn.setAttribute("aria-expanded", String(!form.hidden));
    if (!form.hidden) form.querySelector('input:not([type="hidden"])')?.focus();
  });
})();

// FAQ (/company/faq/): show/hide the filter panel and filter questions by category and subcategory
// (Gatsby sections/General/Faq/index.js). Without JS every question is listed.
(() => {
  const root = document.querySelector(".faq");
  if (!root) return;
  const toggle = root.querySelector(".faq__toggle");
  const reset = root.querySelector(".faq__reset");
  const panel = root.querySelector("#faq-filters");
  const subBox = root.querySelector("[data-faq-subcategories]");
  const subMsg = root.querySelector("[data-faq-sub-message]");
  const count = root.querySelector("[data-faq-count]");
  const empty = root.querySelector(".faq__empty");
  const cats = [...root.querySelectorAll(".faq__category")];
  const catBoxes = [...root.querySelectorAll('input[name="category"]')];
  const esc = (s) =>
    s.replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );

  toggle.setAttribute("aria-controls", "faq-filters");
  toggle.setAttribute("aria-expanded", "false");
  toggle.addEventListener("click", () => {
    const open = !panel.classList.contains("is-open");
    panel.classList.toggle("is-open", open);
    panel.setAttribute("aria-hidden", String(!open));
    panel.inert = !open;
    toggle.textContent = open ? "Hide Filters" : "Show Filters";
    toggle.setAttribute("aria-label", open ? "Hide filters" : "Show filters");
    toggle.setAttribute("aria-expanded", String(open));
  });

  const selected = (name) =>
    [...root.querySelectorAll(`input[name="${name}"]:checked`)].map(
      (i) => i.value,
    );

  const renderSubs = () => {
    const chosen = selected("category");
    const keep = selected("subcategory");
    const subs = new Set();
    cats
      .filter((c) => chosen.includes(c.dataset.category))
      .forEach((c) =>
        c
          .querySelectorAll(".faq__subcategory")
          .forEach((s) => subs.add(s.dataset.subcategory)),
      );
    const list = [...subs].sort();
    subBox.innerHTML = list
      .map(
        (s) =>
          `<label class="faq__option"><input type="checkbox" name="subcategory" value="${esc(s)}"${keep.includes(s) ? " checked" : ""}> ${esc(s)}</label>`,
      )
      .join("");
    subMsg.hidden = chosen.length > 0 && list.length > 0;
    subMsg.textContent = chosen.length
      ? "No subcategories available for the selected categories."
      : "Please select a category first to see relevant subcategories.";
  };

  const apply = () => {
    const chosen = selected("category");
    const subs = selected("subcategory");
    let shown = 0;
    cats.forEach((c) => {
      const catOn = !chosen.length || chosen.includes(c.dataset.category);
      let catShown = 0;
      c.querySelectorAll(".faq__subcategory").forEach((s) => {
        const on =
          catOn &&
          (!chosen.length ||
            !subs.length ||
            subs.includes(s.dataset.subcategory));
        s.hidden = !on;
        if (on) catShown += s.querySelectorAll(".faq__item").length;
      });
      c.hidden = catShown === 0;
      shown += catShown;
    });
    let text = `Showing ${shown} ${shown === 1 ? "FAQ" : "FAQs"}`;
    if (chosen.length)
      text += ` in categories: <strong>${esc(chosen.join(", "))}</strong>`;
    if (subs.length)
      text += ` under subcategories: <strong>${esc(subs.join(", "))}</strong>`;
    count.innerHTML = text;
    count.parentElement.hidden = shown === 0;
    empty.hidden = shown !== 0;
    root.classList.toggle("is-filtered", chosen.length > 0 || subs.length > 0);
  };

  root.addEventListener("change", (e) => {
    if (e.target.name === "category") renderSubs();
    apply();
  });
  reset.addEventListener("click", () => {
    catBoxes.forEach((b) => {
      b.checked = false;
    });
    renderSubs();
    apply();
  });

  // Smooth open/close animation for FAQ <details> accordions (Gatsby AccordionBodyWrapper).
  const rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const closeTimers = new WeakMap();
  const closeItem = (item) => {
    if (!item.open || item.classList.contains("is-closing")) return;
    const body = item.querySelector(".faq__body");
    item.classList.add("is-closing");
    const finish = () => {
      clearTimeout(closeTimers.get(item));
      item.open = false;
      item.classList.remove("is-closing");
    };
    if (!body || rmQuery.matches) {
      finish();
      return;
    }
    const onEnd = (e) => {
      if (e.target !== body || e.propertyName !== "grid-template-rows") return;
      body.removeEventListener("transitionend", onEnd);
      finish();
    };
    body.addEventListener("transitionend", onEnd);
    closeTimers.set(
      item,
      setTimeout(() => {
        body.removeEventListener("transitionend", onEnd);
        finish();
      }, 450),
    );
  };
  const openItem = (item) => {
    clearTimeout(closeTimers.get(item));
    root.querySelectorAll(".faq__item[open]").forEach((other) => {
      if (other !== item) closeItem(other);
    });
    if (rmQuery.matches) {
      item.classList.remove("is-closing");
      item.open = true;
      return;
    }
    item.classList.add("is-closing");
    item.open = true;
    void item.offsetHeight;
    item.classList.remove("is-closing");
  };
  root.addEventListener("click", (e) => {
    const summary = e.target.closest(".faq__item > summary");
    if (!summary || rmQuery.matches) return;
    e.preventDefault();
    const item = summary.parentElement;
    if (item.open && !item.classList.contains("is-closing")) closeItem(item);
    else openItem(item);
  });
})();
