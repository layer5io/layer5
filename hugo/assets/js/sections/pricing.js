// /pricing/: Monthly/Yearly toggle, collapsible feature descriptions and FAQ filters.
// Currency, the add-ons calculator and the reviews slider are Phase 4 islands (data-island="pricing-*").
(() => {
  const root = document.querySelector('.pricing-page');
  if (!root) return;

  // Billing period: every toggle stays in sync; [data-monthly]/[data-yearly] hold both texts.
  const setPeriod = (period) => {
    root.dataset.period = period;
    root.querySelectorAll('[data-set-period]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setPeriod === period)));
    root.querySelectorAll('[data-monthly]').forEach((el) => { el.textContent = el.dataset[period]; });
  };
  root.addEventListener('click', (e) => {
    const periodBtn = e.target.closest('[data-set-period]');
    if (periodBtn) { setPeriod(periodBtn.dataset.setPeriod); return; }
    const toggle = e.target.closest('.feature-details__toggle');
    if (toggle && !toggle.disabled) {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      const desc = document.getElementById(toggle.getAttribute('aria-controls'));
      if (desc) desc.hidden = !open;
    }
  });

  // FAQ filters (General/Faq): categories, then subcategories of the selected categories.
  const faq = root.querySelector('.pricing-faq');
  if (!faq) return;
  const panel = faq.querySelector('#pricing-faq-filters');
  const showBtn = faq.querySelector('[data-faq-toggle]');
  const resetBtn = faq.querySelector('[data-faq-reset]');
  const count = faq.querySelector('[data-faq-count]');
  const cats = [...faq.querySelectorAll('[data-faq-category]')];
  const subs = [...faq.querySelectorAll('[data-faq-subcategory]')];
  const subEmpty = faq.querySelector('[data-faq-sub-empty]');

  const apply = () => {
    const selCats = cats.filter((c) => c.checked).map((c) => c.value);
    subs.forEach((s) => {
      const label = s.closest('[data-faq-sub-for]');
      const show = label.dataset.faqSubFor.split('|').some((c) => selCats.includes(c));
      label.hidden = !show;
      if (!show) s.checked = false;
    });
    const selSubs = subs.filter((s) => s.checked).map((s) => s.value);
    subEmpty.hidden = selCats.length > 0;
    let shown = 0;
    faq.querySelectorAll('.faq-category').forEach((cat) => {
      const catOk = !selCats.length || selCats.includes(cat.dataset.category);
      let catShown = 0;
      cat.querySelectorAll('.faq-subcategory').forEach((sub) => {
        const ok = catOk && (!selCats.length || !selSubs.length || selSubs.includes(sub.dataset.subcategory));
        sub.hidden = !ok;
        if (ok) catShown += sub.querySelectorAll('.pricing-faq__item').length;
      });
      cat.hidden = catShown === 0;
      shown += catShown;
    });
    let text = `Showing ${shown} ${shown === 1 ? 'FAQ' : 'FAQs'}`;
    if (selCats.length) text += ` in categories: ${selCats.join(', ')}`;
    if (selSubs.length) text += ` under subcategories: ${selSubs.join(', ')}`;
    count.textContent = text;
    resetBtn.hidden = !(selCats.length || selSubs.length);
  };

  showBtn.addEventListener('click', () => {
    const open = panel.hidden;
    panel.hidden = !open;
    showBtn.setAttribute('aria-expanded', String(open));
    showBtn.textContent = open ? 'Hide Filters' : 'Show Filters';
  });
  resetBtn.addEventListener('click', () => { [...cats, ...subs].forEach((i) => { i.checked = false; }); apply(); });
  panel.addEventListener('change', apply);
})();
