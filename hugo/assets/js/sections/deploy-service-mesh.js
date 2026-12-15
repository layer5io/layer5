/* deploy-service-mesh.js: /deploy-service-mesh/ questionnaire (Gatsby sections/DeployServiceMesh). Sliders update
   their value, fill and the "How strongly" meter (average of the first three factors, of all eight after
   "Continue"); "Continue" checks the contact fields and unlocks the last five factors; the hidden `message` field
   carries the Gatsby summary lines so assets/js/main.js posts the same body. */
(() => {
  const form = document.querySelector("[data-dsm-form]");
  if (!form) return;
  const sliders = [...form.querySelectorAll("[data-dsm-factor]")];
  const meter = document.querySelector("[data-dsm-meter]");
  const bar = meter?.firstElementChild;
  const gate = form.querySelector("[data-dsm-gate]");
  const locked = form.querySelector("[data-dsm-locked]");
  const message = form.querySelector("[data-dsm-message]");
  let open = false;

  const update = () => {
    const used = open ? sliders : sliders.slice(0, 3);
    const avg = used.reduce((s, el) => s + +el.value, 0) / used.length;
    if (bar) bar.style.width = `${avg}%`;
    meter?.setAttribute("aria-valuenow", Math.round(avg));
    message.value = sliders
      .map((el) => `${el.dataset.dsmFactor}: ${el.value}`)
      .join("\n");
  };
  sliders.forEach((el) => {
    el.addEventListener("input", () => {
      el.style.setProperty("--v", `${el.value}%`);
      const out = el.closest(".dsm__slider-row").querySelector("output");
      if (out) out.textContent = el.value;
      update();
    });
  });

  const contact = ["firstName", "lastName", "organization", "email"].map(
    (n) => form.elements[n],
  );
  const proceed = () => {
    const bad = contact.find((f) => !f.value.trim() || !f.checkValidity());
    if (bad) {
      bad.reportValidity();
      bad.focus();
      return;
    }
    open = true;
    gate.hidden = true;
    locked.classList.remove("is-locked");
    locked.inert = false;
    update();
    locked.querySelector('input[type="range"]')?.focus();
  };
  form.querySelector("[data-dsm-continue]").addEventListener("click", proceed);
  contact.forEach((f) =>
    f.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        proceed();
      }
    }),
  );

  locked.classList.add("is-locked");
  locked.inert = true;
  update();
})();
