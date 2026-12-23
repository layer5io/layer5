// /pricing/: collapsible feature descriptions and FAQ filters. Currency, the Monthly/Yearly toggles and the add-ons
// calculator are the island "pricing" (assets/js/islands/pricing.js); the reviews slider is its own island.
(() => {
  const root = document.querySelector(".pricing-page");
  if (!root) return;

  root.addEventListener("click", (e) => {
    const toggle = e.target.closest(".feature-details__toggle");
    if (toggle && !toggle.disabled) {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      const desc = document.getElementById(
        toggle.getAttribute("aria-controls"),
      );
      if (desc) {
        desc.classList.toggle("is-open", open);
        desc.setAttribute("aria-hidden", String(!open));
        desc.inert = !open;
      }
    }
  });

  // FAQ filters (General/Faq): categories, then subcategories of the selected categories.
  const faq = root.querySelector(".pricing-faq");
  if (!faq) return;
  const panel = faq.querySelector("#pricing-faq-filters");
  const showBtn = faq.querySelector("[data-faq-toggle]");
  const resetBtn = faq.querySelector("[data-faq-reset]");
  const count = faq.querySelector("[data-faq-count]");
  const cats = [...faq.querySelectorAll("[data-faq-category]")];
  const subs = [...faq.querySelectorAll("[data-faq-subcategory]")];
  const subEmpty = faq.querySelector("[data-faq-sub-empty]");

  const apply = () => {
    const selCats = cats.filter((c) => c.checked).map((c) => c.value);
    subs.forEach((s) => {
      const label = s.closest("[data-faq-sub-for]");
      const show = label.dataset.faqSubFor
        .split("|")
        .some((c) => selCats.includes(c));
      label.hidden = !show;
      if (!show) s.checked = false;
    });
    const selSubs = subs.filter((s) => s.checked).map((s) => s.value);
    subEmpty.hidden = selCats.length > 0;
    let shown = 0;
    faq.querySelectorAll(".faq-category").forEach((cat) => {
      const catOk = !selCats.length || selCats.includes(cat.dataset.category);
      let catShown = 0;
      cat.querySelectorAll(".faq-subcategory").forEach((sub) => {
        const ok =
          catOk &&
          (!selCats.length ||
            !selSubs.length ||
            selSubs.includes(sub.dataset.subcategory));
        sub.hidden = !ok;
        if (ok) catShown += sub.querySelectorAll(".pricing-faq__item").length;
      });
      cat.hidden = catShown === 0;
      shown += catShown;
    });
    let text = `Showing ${shown} ${shown === 1 ? "FAQ" : "FAQs"}`;
    if (selCats.length) text += ` in categories: ${selCats.join(", ")}`;
    if (selSubs.length) text += ` under subcategories: ${selSubs.join(", ")}`;
    count.textContent = text;
    resetBtn.hidden = !(selCats.length || selSubs.length);
  };

  showBtn.addEventListener("click", () => {
    const open = !panel.classList.contains("is-open");
    panel.classList.toggle("is-open", open);
    panel.setAttribute("aria-hidden", String(!open));
    panel.inert = !open;
    showBtn.setAttribute("aria-expanded", String(open));
    showBtn.textContent = open ? "Hide Filters" : "Show Filters";
  });
  resetBtn.addEventListener("click", () => {
    [...cats, ...subs].forEach((i) => {
      i.checked = false;
    });
    apply();
  });
  panel.addEventListener("change", apply);

  // Smooth open/close animation for <details class="pricing-faq__item">.
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  faq.addEventListener("click", (e) => {
    const summary = e.target.closest(".pricing-faq__item > summary");
    if (!summary || reducedMotion.matches) return;
    const item = summary.parentElement;
    if (!item.open) return;
    e.preventDefault();
    item.classList.add("is-closing");
    const body = item.querySelector(".pricing-faq__answer");
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      item.open = false;
      item.classList.remove("is-closing");
    };
    body?.addEventListener("transitionend", (ev) => {
      if (ev.target === body) finish();
    }, { once: true });
    setTimeout(finish, 400);
  });
})();
