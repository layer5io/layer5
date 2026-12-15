// Programs (P3-08): the edition picker on /programs/<slug>/ pages navigates to the chosen edition (react-select in Gatsby).
document.querySelectorAll("[data-program-select]").forEach((select) => {
  select.addEventListener("change", () => {
    if (select.value) window.location.assign(select.value);
  });
});
