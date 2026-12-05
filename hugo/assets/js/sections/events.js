// Events (P3-04): list tabs on /community/events/, past-event check on event pages (the upcoming slider is the
// carousel island).
(() => {
  // All / Events / Workshops / MeetUps tabs (src/sections/Events/index.js): show one panel at a time.
  document.querySelectorAll('[data-events-tabs]').forEach((tabs) => {
    const root = tabs.parentElement;
    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tab]');
      if (!btn) return;
      tabs.querySelectorAll('[data-tab]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      root.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== btn.dataset.tab; });
    });
  });

  // Event pages: the registration form and "Join us" button only show while the event has not started (Gatsby
  // compares the event date with the visitor's clock). The build decides first; this catches builds older than the event.
  document.querySelectorAll('[data-event-until]').forEach((el) => {
    if (new Date(el.dataset.eventUntil) < new Date()) el.hidden = true;
  });
})();
