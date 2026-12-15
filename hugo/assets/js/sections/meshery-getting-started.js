// /cloud-native-management/meshery/getting-started/: copy buttons, the scroll-linked steps list (indicator + terminal),
// and the platform picker. Vanilla stand-ins for the Gatsby React state (Phase 4 island "animated-terminal" adds the typing).
(() => {
  // Copy buttons on code blocks.
  document.querySelectorAll("[data-mshr-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = [...btn.parentElement.querySelectorAll(".mshr-code__text")]
        .map((l) => l.textContent)
        .join("\n");
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "Copied!";
      } catch {
        btn.textContent = "Copy failed";
      }
      setTimeout(() => {
        btn.textContent = "Copy";
      }, 1500);
    });
  });

  // Steps list: the step in view drives the indicator and the terminal (hero terminal until the page is scrolled 300px).
  const steps = document.querySelector("[data-mshr-steps]");
  if (steps && "IntersectionObserver" in window) {
    const items = [...steps.querySelectorAll(".mshr-step")];
    const marks = [...steps.querySelectorAll(".mshr-steps__indicator li")];
    const terms = [...steps.querySelectorAll(".mshr-terminal")];
    const inView = new Array(items.length).fill(false);
    let focused = 0;
    const render = () => {
      marks.forEach((m, i) => m.classList.toggle("active", i === focused));
      const t = window.scrollY <= 300 ? 0 : focused + 1;
      terms.forEach((el, i) => {
        el.hidden = i !== t;
      });
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          inView[items.indexOf(e.target)] = e.isIntersecting;
        });
        const first = inView.indexOf(true);
        if (first !== -1) focused = first;
        render();
      },
      { threshold: 0.4 },
    );
    items.forEach((it) => io.observe(it));
    window.addEventListener("scroll", render, { passive: true });
  }

  // Platform picker: one platform open at a time; clicking it again closes it.
  const grid = document.querySelector("[data-mshr-platforms]");
  if (grid) {
    const buttons = [...grid.querySelectorAll(".mshr-platform")];
    const select = (btn, toggle) => {
      const open = toggle && btn.getAttribute("aria-expanded") === "true";
      buttons.forEach((b) => {
        const on = !open && b === btn;
        b.setAttribute("aria-expanded", String(on));
        document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
      });
    };
    buttons.forEach((b) => b.addEventListener("click", () => select(b, true)));
    // Platform logos in the Install step jump to and open their platform.
    document.querySelectorAll("[data-mshr-platform]").forEach((a) =>
      a.addEventListener("click", (e) => {
        const btn = document.getElementById(
          `platform-${a.dataset.mshrPlatform}`,
        );
        if (!btn) return;
        e.preventDefault();
        select(btn, false);
        btn.scrollIntoView({ behavior: "smooth", block: "center" });
      }),
    );
  }
})();
