/* Learn (P3-09): learning path bookmarks, the course notification and the mobile chapter list toggle.
   Gatsby sources: src/sections/Learn-Layer5/{Course-Overview,Chapters}, src/components/Learn-Components/
   {TOC-Chapters,BookmarkNotification}. localStorage key "bookmarkpath-<course>" is the one Gatsby uses. */
(function () {
  var store = {
    get: function (k) {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    },
    set: function (k, v) {
      try {
        localStorage.setItem(k, v);
      } catch {
        /* private mode */
      }
    },
  };

  // Chapter: remember where the visitor is in this course.
  var chapter = document.querySelector("[data-learn-chapter]");
  if (chapter)
    store.set(
      "bookmarkpath-" + chapter.getAttribute("data-learn-chapter"),
      location.pathname.replace(/\.html$/, ""),
    );

  // Course overview: "Get Started" becomes "Start Again" plus "Resume" when there is a bookmark.
  var course = document.querySelector("[data-learn-course]");
  if (course) {
    var saved = store.get(
      "bookmarkpath-" + course.getAttribute("data-learn-course"),
    );
    var start = course.querySelector("[data-learn-start]");
    var resume = course.querySelector("[data-learn-resume]");
    if (saved && start && resume) {
      start.textContent = "Start Again";
      resume.href = saved;
      resume.hidden = false;
    }
    var note = course.querySelector("[data-learn-note]");
    var close = course.querySelector("[data-learn-note-close]");
    if (note && close)
      close.addEventListener("click", function () {
        note.hidden = true;
      });
  }

  // Chapter list toggle (below 768px the list is collapsed behind the dropdown icon).
  document.querySelectorAll("[data-learn-toc-toggle]").forEach(function (btn) {
    var list = document.getElementById(btn.getAttribute("aria-controls"));
    if (!list) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Hide chapters" : "Show chapters");
      list.classList.toggle("is-open", open);
    });
  });

  // Workshops: a card expands to full width and shows its abstract; one open at a time (Workshop-grid toggleActive).
  var cols = document.querySelectorAll("[data-workshop-col]");
  cols.forEach(function (col) {
    var btn = col.querySelector("[data-workshop-toggle]");
    var abstract = col.querySelector("[data-workshop-abstract]");
    if (!btn || !abstract) return;
    btn.addEventListener("click", function () {
      var open = !col.classList.contains("is-open");
      cols.forEach(function (c) {
        c.classList.remove("is-open");
        var a = c.querySelector("[data-workshop-abstract]");
        var b = c.querySelector("[data-workshop-toggle]");
        if (a) a.hidden = true;
        if (b) b.setAttribute("aria-expanded", "false");
      });
      col.classList.toggle("is-open", open);
      abstract.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      col.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // Kanvas labs: vertical tabs (react-tabs) and scenario cards that open one at a time (ScenarioCard).
  document.querySelectorAll("[data-learn-tabs]").forEach(function (root) {
    var tabs = Array.prototype.slice.call(
      root.querySelectorAll('[role="tab"]'),
    );
    var select = function (tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        select(t);
      });
      t.addEventListener("keydown", function (e) {
        var d =
          e.key === "ArrowDown" || e.key === "ArrowRight"
            ? 1
            : e.key === "ArrowUp" || e.key === "ArrowLeft"
              ? -1
              : 0;
        if (!d) return;
        e.preventDefault();
        var next = tabs[(i + d + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  });
  var scenarios = document.querySelectorAll("[data-scenario]");
  var setScenario = function (s, open) {
    var b = s.querySelector("[data-scenario-toggle]");
    var c = s.querySelector("[data-scenario-content]");
    var l = s.querySelector("[data-scenario-label]");
    if (b) b.setAttribute("aria-expanded", String(open));
    if (c) c.hidden = !open;
    if (l) l.textContent = open ? "Close Scenario" : "Open Scenario";
  };
  scenarios.forEach(function (s) {
    var card = s.firstElementChild;
    if (!card) return;
    card.addEventListener("click", function (e) {
      if (e.target.closest("a")) return;
      var open =
        s
          .querySelector("[data-scenario-toggle]")
          .getAttribute("aria-expanded") !== "true";
      scenarios.forEach(function (o) {
        setScenario(o, false);
      });
      setScenario(s, open);
    });
  });
})();
