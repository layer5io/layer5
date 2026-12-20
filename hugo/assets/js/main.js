/* layer5.io site script (bundled into assets/js/site.js): theme, header, search opener and small hooks. Page widgets are islands (assets/js/islands). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;

  /* Theme toggle (initial theme is set by the inline <head> script) */
  const toggle = $("[data-theme-toggle]");
  const syncToggle = () =>
    toggle &&
    toggle.setAttribute("aria-pressed", String(html.dataset.theme === "dark"));
  syncToggle();
  toggle?.addEventListener("click", () => {
    html.dataset.theme = html.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("theme", html.dataset.theme);
    } catch {
      /* storage blocked: skip */
    }

    syncToggle();
  });

  /* Sticky header & floating scroll-to-top button. */
  const header = $("[data-site-header]");
  const topBtn = $("[data-scroll-top]");
  if (header || topBtn) {
    const onScroll = () => {
      header?.classList.toggle("is-scrolled", window.scrollY > 50);
      if (topBtn) topBtn.hidden = window.scrollY <= 0;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    topBtn?.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    });
  }

  /* Header mega-menu (desktop): hover or click opens, Escape/outside click/focus-out closes.
     Without JS the top-level links still work and the disclosure buttons stay hidden. */
  const menus = $$("[data-menu]");
  if (menus.length) {
    const desktop = matchMedia(
      "(min-width: 1101px)",
    ); /* navigation.style.js: <= 1100px is the mobile menu */
    const setOpen = (m, open, byHover = false) => {
      const btn = $("[data-menu-toggle]", m),
        panel = $("[data-menu-panel]", m);
      if (!btn || !panel) return;
      btn.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
      m.classList.toggle("is-open", open);
      m.dataset.hover = String(open && byHover);
    };
    const closeAll = (except) =>
      menus.forEach((m) => m !== except && setOpen(m, false));
    let touch = false; /* last pointer was a finger or pen: the first tap on a top link opens its panel */
    document.addEventListener(
      "pointerdown",
      (e) => {
        touch = e.pointerType !== "mouse";
      },
      true,
    );
    menus.forEach((m) => {
      const btn = $("[data-menu-toggle]", m),
        panel = $("[data-menu-panel]", m);
      if (!btn || !panel) return;
      btn.hidden = false; /* JS is running, so the disclosure control is usable */
      const isOpen = () => btn.getAttribute("aria-expanded") === "true";
      let timer;
      m.firstElementChild.addEventListener("click", (e) => {
        if (touch && desktop.matches && !isOpen()) {
          e.preventDefault();
          closeAll(m);
          setOpen(m, true);
        }
      });
      btn.addEventListener("click", () => {
        if (m.dataset.hover === "true") {
          m.dataset.hover = "false";
          return;
        } /* opened by hover: a click pins it open */
        closeAll(m);
        setOpen(m, !isOpen());
      });
      m.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse" || !desktop.matches) return;
        clearTimeout(timer);
        closeAll(m);
        if (!isOpen()) setOpen(m, true, true);
      });
      m.addEventListener("pointerleave", (e) => {
        if (e.pointerType !== "mouse") return;
        timer = setTimeout(() => {
          if (
            m.dataset.hover === "true" ||
            (isOpen() && !m.contains(document.activeElement))
          )
            setOpen(m, false);
        }, 150);
      });
      m.addEventListener("focusout", (e) => {
        if (isOpen() && !m.contains(e.relatedTarget) && !m.matches(":hover"))
          setOpen(m, false);
      });
      m.addEventListener("keydown", (e) => {
        if (!desktop.matches) return;
        const links = $$('a:not([tabindex="-1"])', panel);
        if (e.key === "ArrowDown" && document.activeElement === btn) {
          e.preventDefault();
          closeAll(m);
          setOpen(m, true);
          links[0]?.focus();
        } else if (e.key === "ArrowUp" && document.activeElement === btn) {
          e.preventDefault();
          closeAll(m);
          setOpen(m, true);
          links[links.length - 1]?.focus();
        } else if (
          panel.contains(document.activeElement) &&
          ["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)
        ) {
          if (!links.length) return;
          e.preventDefault();
          const i = links.indexOf(document.activeElement);
          let next;
          if (e.key === "Home") next = 0;
          else if (e.key === "End") next = links.length - 1;
          else if (i === -1)
            next = e.key === "ArrowDown" ? 0 : links.length - 1;
          else
            next =
              (i + (e.key === "ArrowDown" ? 1 : -1) + links.length) %
              links.length;
          links[next].focus();
        }
      });
    });
    /* Escape closes the open menu wherever focus is, including a menu opened by pointer hover. */
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const open = menus.find((m) => m.classList.contains("is-open"));
      if (!open) return;
      const btn = $("[data-menu-toggle]", open);
      const inside = open.contains(document.activeElement);
      setOpen(open, false);
      if (inside && btn) btn.focus();
    });
    document.addEventListener("click", (e) => {
      if (desktop.matches && !e.target.closest("[data-menu]")) closeAll();
    });
    desktop.addEventListener("change", () => closeAll());
  }

  /* Mobile primary navigation (kept separate from the desktop mega-menu handlers). */
  const mobileNavButton = $("[data-mobile-nav-toggle]");
  const primaryNav = $("#primary-navigation");
  if (mobileNavButton && primaryNav) {
    const mobile = matchMedia("(max-width: 1100px)");
    const submenuButtons = $$("[data-mobile-submenu-toggle]", primaryNav);
    const setSubmenuOpen = (button, open) => {
      const panel = document.getElementById(
        button.getAttribute("aria-controls"),
      );
      if (!panel) return;
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute(
        "aria-label",
        `${open ? "Collapse" : "Expand"} ${button.dataset.mobileSubmenuToggle} submenu`,
      );
      panel.hidden = !open;
    };
    const closeSubmenus = () =>
      submenuButtons.forEach((button) => setSubmenuOpen(button, false));
    let closeTimer = null;
    let transitionEndHandler = null;

    const clearNavigationClose = () => {
      if (closeTimer !== null) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      if (transitionEndHandler) {
        primaryNav.removeEventListener("transitionend", transitionEndHandler);
        transitionEndHandler = null;
      }
    };

    const finishNavigationClose = () => {
      clearNavigationClose();
      primaryNav.hidden = true;
    };

    const NAV_SCROLL_KEY = "l5-nav-scroll";
    primaryNav.addEventListener("click", (event) => {
      if (event.target.closest("a[href]")) {
        try { sessionStorage.setItem(NAV_SCROLL_KEY, String(primaryNav.scrollTop)); } catch {}
      }
    });
    const setNavigationOpen = (open, immediate = false) => {
      mobileNavButton.setAttribute("aria-expanded", String(open));
      mobileNavButton.setAttribute(
        "aria-label",
        `${open ? "Close" : "Open"} primary navigation`,
      );

      if (open) {
        clearNavigationClose();
        primaryNav.hidden = false;
        requestAnimationFrame(() => {
          if (mobileNavButton.getAttribute("aria-expanded") === "true") {
            primaryNav.classList.add("nav-open");
            try {
              const saved = sessionStorage.getItem(NAV_SCROLL_KEY);
              if (saved !== null) {
                primaryNav.scrollTop = Number(saved) || 0;
                sessionStorage.removeItem(NAV_SCROLL_KEY);
              }
            } catch {}
          }
        });
        return;
      }

      closeSubmenus();
      primaryNav.classList.remove("nav-open");

      if (
        immediate ||
        !mobile.matches ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        clearNavigationClose();
        primaryNav.hidden = mobile.matches;
        return;
      }

      clearNavigationClose();
      transitionEndHandler = (event) => {
        if (event.target !== primaryNav || event.propertyName !== "opacity")
          return;
        finishNavigationClose();
      };
      primaryNav.addEventListener("transitionend", transitionEndHandler);
      closeTimer = setTimeout(finishNavigationClose, 350);
    };
    const syncBreakpoint = () => {
      mobileNavButton.hidden = !mobile.matches;
      submenuButtons.forEach((button) => {
        button.hidden = !mobile.matches;
      });
      closeSubmenus();
      /* Live's mobile card lists every submenu expanded; desktop panels open on demand. */
      $$("[data-menu-panel]", primaryNav).forEach((panel) => {
        panel.hidden = !mobile.matches;
      });
      setNavigationOpen(false, true);
    };

    syncBreakpoint();
    mobile.addEventListener("change", syncBreakpoint);
    mobileNavButton.addEventListener("click", () =>
      setNavigationOpen(
        mobileNavButton.getAttribute("aria-expanded") !== "true",
      ),
    );
    submenuButtons.forEach((button) =>
      button.addEventListener("click", () => {
        const open = button.getAttribute("aria-expanded") !== "true";
        closeSubmenus();
        setSubmenuOpen(button, open);
      }),
    );
    document.addEventListener("click", (event) => {
      if (
        !mobile.matches ||
        mobileNavButton.getAttribute("aria-expanded") !== "true"
      )
        return;
      if (event.target.closest("#primary-navigation, [data-mobile-nav-toggle]"))
        return;
      setNavigationOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (!mobile.matches || event.key !== "Escape") return;
      const openButton = submenuButtons.find(
        (button) => button.getAttribute("aria-expanded") === "true",
      );
      if (openButton) {
        event.preventDefault();
        setSubmenuOpen(openButton, false);
        openButton.focus();
        return;
      }
      if (mobileNavButton.getAttribute("aria-expanded") === "true") {
        event.preventDefault();
        setNavigationOpen(false);
        mobileNavButton.focus();
      }
    });
  }

  /* {{< terminal >}} copy-to-clipboard */
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    const text =
      btn.closest("[data-terminal]")?.querySelector("code")?.innerText ?? "";
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = "Copied";
    } catch {
      btn.textContent = "Press Ctrl+C";
    }
    setTimeout(() => (btn.textContent = "Copy"), 1600);
  });

  /* Client-side filtering for integrations (replaces js-search for small catalogs) */
  $$("[data-filter-root]").forEach((root) => {
    const input = $("[data-filter-input]", root),
      chips = $$("[data-filter-chip]", root);
    const items = $$("[data-filter-item]", root),
      count = $("[data-filter-count]", root),
      empty = $("[data-filter-empty]", root);
    let cat = "";
    const apply = () => {
      const q = (input?.value || "").trim().toLowerCase();
      let n = 0;
      items.forEach((el) => {
        const ok =
          (!cat || el.dataset.category === cat) &&
          (!q || el.dataset.name.includes(q));
        el.hidden = !ok;
        if (ok) n++;
      });
      if (count) count.textContent = n;
      if (empty) empty.hidden = n !== 0;
    };
    input?.addEventListener("input", apply);
    chips.forEach((c) =>
      c.addEventListener("click", () => {
        cat = c.dataset.filterChip;
        chips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
        apply();
      }),
    );
  });

  /* Search dialog: "/", Ctrl/Cmd+K and [data-search-open] open it; the first open loads the search island (Pagefind). */
  const dlg = $("#search-dialog");
  const openSearch = (e) => {
    e?.preventDefault();
    if (!dlg || dlg.open) return;
    dlg.showModal();
    if (!dlg.dataset.loading) {
      dlg.dataset.loading = 1;
      document.head.append(
        Object.assign(document.createElement("script"), {
          type: "module",
          src: dlg.dataset.src,
          integrity: dlg.dataset.integrity,
        }),
      );
    }
  };
  $$("[data-search-open]").forEach((b) =>
    b.addEventListener("click", openSearch),
  );
  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if (
      (e.key === "/" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !t.isContentEditable &&
        !/^(input|textarea|select)$/i.test(t.tagName)) ||
      ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")
    )
      openSearch(e);
  });

  /* Forms (P4-02): every form[data-form] is enhanced by the form island (assets/js/islands/form.js), loaded on the
     first focus inside or submit of one; a submit before it has loaded is queued and replayed by the island. */
  const loadForms = (e) => {
    const form = e.target.closest?.("form[data-form-src]");
    if (!form || "formReady" in form.dataset) return;
    if (e.type === "submit") {
      e.preventDefault();
      form.dataset.formQueued = "";
    }
    if (html.dataset.formJs) return;
    html.dataset.formJs = 1;
    const js = Object.assign(document.createElement("script"), {
      type: "module",
      src: form.dataset.formSrc,
      integrity: form.dataset.formSri,
    });
    js.onerror = () => {
      delete html.dataset.formJs;
      const s = $("[data-form-status]", form);
      if (s) s.textContent = "We could not reach the server. Please try again.";
    };
    document.head.append(js);
  };
  document.addEventListener("focusin", loadForms);
  document.addEventListener("submit", loadForms);
})();
