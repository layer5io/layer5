// Events (P3-04): list tabs on /community/events/, past-event check on event pages (the upcoming slider is the
// carousel island).
(() => {
  // All / Events / Workshops / MeetUps tabs (src/sections/Events/index.js): show one panel at a time.
  document.querySelectorAll("[data-events-tabs]").forEach((tabs) => {
    const root = tabs.parentElement;
    tabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tab]");
      if (!btn) return;
      tabs.querySelectorAll("[data-tab]").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      root.querySelectorAll("[data-panel]").forEach((p) => {
        p.hidden = p.dataset.panel !== btn.dataset.tab;
      });
    });
  });

  // Event pages: date-only events stay visible through the end of the UTC event day (layouts/events/single.html
  // advances midnight UTC by +1 day), while explicit non-midnight timestamps stay exact.
  const DAY_MS = 24 * 60 * 60 * 1000;
  const parseEventCutoff = (raw) => {
    if (typeof raw !== "string") return NaN;
    const trimmed = raw.trim();
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (dateOnly) {
      const y = Number(dateOnly[1]);
      const m = Number(dateOnly[2]);
      const d = Number(dateOnly[3]);
      const startMs = Date.UTC(y, m - 1, d);
      const parsed = new Date(startMs);
      if (
        parsed.getUTCFullYear() !== y ||
        parsed.getUTCMonth() !== m - 1 ||
        parsed.getUTCDate() !== d
      )
        return NaN;
      return startMs + DAY_MS;
    }
    return Date.parse(trimmed);
  };

  const now = Date.now();
  document.querySelectorAll("[data-event-until]").forEach((el) => {
    const cutoff = parseEventCutoff(el.dataset.eventUntil);
    if (!Number.isNaN(cutoff) && now >= cutoff) el.hidden = true;
  });
})();
