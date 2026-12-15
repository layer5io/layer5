// /cloud-native-management/meshery/: the feature list (>= 768px) of Gatsby src/components/Features-carousel. The
// sliders on this page (Kanvas slides, the < 768px feature carousel) are the carousel island.
(() => {
  const show = (panels, idx) =>
    panels.forEach((p, i) => {
      p.hidden = i !== idx;
    });

  // Feature list (>= 768px): clicking a feature opens it and shows its image.
  document.querySelectorAll("[data-mshr-features]").forEach((root) => {
    const items = [...root.querySelectorAll(".options > .feature")];
    const panels = [...root.querySelectorAll(".mshr-fc__panel")];
    items.forEach((item, idx) =>
      item.querySelector("button.heading").addEventListener("click", () => {
        items.forEach((it, i) => {
          it.classList.toggle("active-feature", i === idx);
          it.querySelector("button.heading").setAttribute(
            "aria-expanded",
            String(i === idx),
          );
        });
        show(panels, idx);
      }),
    );
  });

  // "Star the Repository" CTA: show the live GitHub star count.
  // Stays hidden if the request fails (offline, rate-limited, blocked).
  document.querySelectorAll("[data-star-count]").forEach(async (el) => {
    const KEY = "meshery-star-count";
    const render = (n) => {
      el.textContent = new Intl.NumberFormat("en", {
        notation: "compact",
        maximumFractionDigits: 1,
      }).format(n);
      el.hidden = false;
      el.closest("a")?.setAttribute(
        "aria-label",
        `Star Meshery on GitHub, ${n.toLocaleString("en")} stars`,
      );
    };
    try {
      const cached = Number(sessionStorage.getItem(KEY));
      if (Number.isFinite(cached) && cached > 0) {
        render(cached);
        return;
      }
    } catch {}
    try {
      const res = await fetch("https://api.github.com/repos/meshery/meshery");
      if (!res.ok) return;
      const { stargazers_count: n } = await res.json();
      if (typeof n !== "number") return;
      render(n);
      try {
        sessionStorage.setItem(KEY, String(n));
      } catch {}
    } catch {
      /* leave the count hidden */
    }
  });
})();
