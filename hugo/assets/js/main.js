/* layer5.io POC — one small file, no framework. Heavy widgets load only when a page has their hook. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const baseMeta = $('meta[name="base-url"]')?.getAttribute('content');
  const rawBase = baseMeta || document.documentElement.dataset.base || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const html = document.documentElement;

  /* Theme toggle (initial theme is set by the inline <head> script) */
  const toggle = $('[data-theme-toggle]');
  const syncToggle = () => toggle && toggle.setAttribute('aria-pressed', String(html.dataset.theme === 'dark'));
  syncToggle();
  toggle?.addEventListener('click', () => {
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', html.dataset.theme); } catch (_) {}
    syncToggle();
  });

  /* Header mega-menu (desktop): hover or click opens, Escape/outside click/focus-out closes.
     Without JS the top-level links still work and the disclosure buttons stay hidden. */
  const menus = $$('[data-menu]');
  if (menus.length) {
    const desktop = matchMedia('(min-width: 800px)');
    const setOpen = (m, open, byHover = false) => {
      const btn = $('[data-menu-toggle]', m), panel = $('[data-menu-panel]', m);
      if (!btn || !panel) return;
      btn.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      m.classList.toggle('is-open', open);
      m.dataset.hover = String(open && byHover);
    };
    const closeAll = (except) => menus.forEach((m) => m !== except && setOpen(m, false));
    menus.forEach((m) => {
      const btn = $('[data-menu-toggle]', m), panel = $('[data-menu-panel]', m);
      if (!btn || !panel) return;
      btn.hidden = false; /* JS is running, so the disclosure control is usable */
      const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
      let timer;
      btn.addEventListener('click', () => {
        if (m.dataset.hover === 'true') { m.dataset.hover = 'false'; return; } /* opened by hover: a click pins it open */
        closeAll(m); setOpen(m, !isOpen());
      });
      m.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse' || !desktop.matches) return;
        clearTimeout(timer); closeAll(m);
        if (!isOpen()) setOpen(m, true, true);
      });
      m.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'mouse') return;
        timer = setTimeout(() => { if (m.dataset.hover === 'true' || (isOpen() && !m.contains(document.activeElement))) setOpen(m, false); }, 150);
      });
      m.addEventListener('focusout', (e) => {
        if (isOpen() && !m.contains(e.relatedTarget) && !m.matches(':hover')) setOpen(m, false);
      });
      m.addEventListener('keydown', (e) => {
        if (!desktop.matches) return;
        const links = $$('a', panel);
        if (e.key === 'ArrowDown' && document.activeElement === btn) {
          e.preventDefault(); closeAll(m); setOpen(m, true); links[0]?.focus();
        } else if (e.key === 'ArrowUp' && document.activeElement === btn) {
          e.preventDefault(); closeAll(m); setOpen(m, true); links[links.length - 1]?.focus();
        } else if (panel.contains(document.activeElement) && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
          if (!links.length) return;
          e.preventDefault();
          const i = links.indexOf(document.activeElement);
          let next;
          if (e.key === 'Home') next = 0;
          else if (e.key === 'End') next = links.length - 1;
          else if (i === -1) next = e.key === 'ArrowDown' ? 0 : links.length - 1;
          else next = (i + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
          links[next].focus();
        }
      });
    });
    /* Escape closes the open menu wherever focus is, including a menu opened by pointer hover. */
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const open = menus.find((m) => m.classList.contains('is-open'));
      if (!open) return;
      const btn = $('[data-menu-toggle]', open);
      const inside = open.contains(document.activeElement);
      setOpen(open, false);
      if (inside && btn) btn.focus();
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('[data-menu]')) closeAll(); });
    desktop.addEventListener('change', () => closeAll());
  }

  /* Mobile primary navigation (kept separate from the desktop mega-menu handlers). */
  const mobileNavButton = $('[data-mobile-nav-toggle]');
  const primaryNav = $('#primary-navigation');
  if (mobileNavButton && primaryNav) {
    const mobile = matchMedia('(max-width: 799.98px)');
    const submenuButtons = $$('[data-mobile-submenu-toggle]', primaryNav);
    const setSubmenuOpen = (button, open) => {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      if (!panel) return;
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', `${open ? 'Collapse' : 'Expand'} ${button.dataset.mobileSubmenuToggle} submenu`);
      panel.hidden = !open;
    };
    const closeSubmenus = () => submenuButtons.forEach((button) => setSubmenuOpen(button, false));
    const setNavigationOpen = (open) => {
      mobileNavButton.setAttribute('aria-expanded', String(open));
      mobileNavButton.setAttribute('aria-label', `${open ? 'Close' : 'Open'} primary navigation`);
      primaryNav.hidden = !open;
      if (!open) closeSubmenus();
    };
    const syncBreakpoint = () => {
      mobileNavButton.hidden = !mobile.matches;
      submenuButtons.forEach((button) => { button.hidden = !mobile.matches; });
      closeSubmenus();
      if (mobile.matches) {
        setNavigationOpen(false);
      } else {
        mobileNavButton.setAttribute('aria-expanded', 'false');
        mobileNavButton.setAttribute('aria-label', 'Open primary navigation');
        primaryNav.hidden = false;
      }
    };

    syncBreakpoint();
    mobile.addEventListener('change', syncBreakpoint);
    mobileNavButton.addEventListener('click', () => setNavigationOpen(mobileNavButton.getAttribute('aria-expanded') !== 'true'));
    submenuButtons.forEach((button) => button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      closeSubmenus();
      setSubmenuOpen(button, open);
    }));
    document.addEventListener('click', (event) => {
      if (!mobile.matches || mobileNavButton.getAttribute('aria-expanded') !== 'true') return;
      if (event.target.closest('#primary-navigation, [data-mobile-nav-toggle]')) return;
      setNavigationOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (!mobile.matches || event.key !== 'Escape') return;
      const openButton = submenuButtons.find((button) => button.getAttribute('aria-expanded') === 'true');
      if (openButton) {
        event.preventDefault();
        setSubmenuOpen(openButton, false);
        openButton.focus();
        return;
      }
      if (mobileNavButton.getAttribute('aria-expanded') === 'true') {
        event.preventDefault();
        setNavigationOpen(false);
        mobileNavButton.focus();
      }
    });
  }

  /* {{< terminal >}} copy-to-clipboard */
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const text = btn.closest('[data-terminal]')?.querySelector('code')?.innerText ?? '';
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; }
    catch (_) { btn.textContent = 'Press Ctrl+C'; }
    setTimeout(() => (btn.textContent = 'Copy'), 1600);
  });

  /* Client-side filtering for integrations (replaces js-search for small catalogs) */
  $$('[data-filter-root]').forEach((root) => {
    const input = $('[data-filter-input]', root), chips = $$('[data-filter-chip]', root);
    const items = $$('[data-filter-item]', root), count = $('[data-filter-count]', root), empty = $('[data-filter-empty]', root);
    let cat = '';
    const apply = () => {
      const q = (input?.value || '').trim().toLowerCase();
      let n = 0;
      items.forEach((el) => {
        const ok = (!cat || el.dataset.category === cat) && (!q || el.dataset.name.includes(q));
        el.hidden = !ok; if (ok) n++;
      });
      if (count) count.textContent = n;
      if (empty) empty.hidden = n !== 0;
    };
    input?.addEventListener('input', apply);
    chips.forEach((c) => c.addEventListener('click', () => {
      cat = c.dataset.filterChip;
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      apply();
    }));
  });

  /* Pagefind search dialog — index is produced after the Hugo build (`make index`) */
  const dlg = $('#search-dialog');
  let searchReady;
  const loadSearch = () => searchReady ||= new Promise((resolve) => {
    const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `${base}pagefind/pagefind-ui.css` });
    const js = Object.assign(document.createElement('script'), { src: `${base}pagefind/pagefind-ui.js` });
    js.onload = () => { new window.PagefindUI({ element: '#search', showSubResults: true, showImages: false, bundlePath: `${base}pagefind/` }); resolve(true); };
    js.onerror = () => { $('.search-missing', dlg).hidden = false; resolve(false); };
    document.head.append(css, js);
  });
  const openSearch = async () => { dlg?.showModal(); await loadSearch(); $('#search input')?.focus(); };
  $$('[data-search-open]').forEach((b) => b.addEventListener('click', openSearch));
  $('[data-search-close]')?.addEventListener('click', () => dlg.close());
  dlg?.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.addEventListener('keydown', (e) => {
    const typing = /input|textarea|select/i.test(document.activeElement?.tagName || '');
    if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openSearch(); }
  });

  /* Newsletter / lead capture: HTML5 validation + fetch to the configured endpoint */
  $$('[data-newsletter]').forEach((form) => {
    const status = $('.form-status', form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { status.textContent = 'Enter a valid email address.'; return; }
      const endpoint = form.dataset.endpoint;
      if (!endpoint) { status.textContent = 'Demo mode: no endpoint configured, nothing was sent.'; return; }
      status.textContent = 'Subscribing…';
      try {
        const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: form.email.value }) });
        status.textContent = res.ok ? 'Thanks! Check your inbox to confirm.' : 'Something went wrong. Try again in a minute.';
      } catch (_) { status.textContent = 'Network error. Try again in a minute.'; }
    });
  });

  /* {{< common-form >}} and {{< content-form >}}: post to the meshery-cloud marketing API, or demo mode without an endpoint */
  const anonEmail = /@(?:duck\.com|protonmail\.com|anonaddy\.me|tuta\.io)$/i;
  const toBody = {
    common: (f) => Object.fromEntries(Object.entries(f).filter(([k, v]) => v.trim() || k === 'company_website')),
    content: (f) => {
      const [firstName, ...rest] = f.name.trim().split(/\s+/);
      const message = [
        `Content type: ${f.content}`, f.title && `Title: ${f.title}`, f.details && `Details: ${f.details}`,
        f.comment && `Comments: ${f.comment}`, `Slack member: ${f.slack}`, f.slackName && `Slack username: ${f.slackName}`,
      ].filter(Boolean).join('\n');
      return { email: f.email, firstName, lastName: rest.join(' ') || firstName, subject: f.title || `Writing program: ${f.content}`, message, scope: 'Community', company_website: f.company_website };
    },
  };
  $$('[data-marketing-form]').forEach((form) => {
    const status = $('.form-status', form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { status.textContent = 'Please fill in the required fields.'; form.reportValidity(); return; }
      const fields = Object.fromEntries(new FormData(form));
      if ('noAnon' in form.dataset && anonEmail.test(fields.email)) { status.textContent = 'Please use a non-anonymous email address.'; return; }
      const endpoint = form.dataset.endpoint;
      if (!endpoint) { status.textContent = 'Demo mode: no endpoint configured, nothing was sent.'; return; }
      const button = $('[type="submit"]', form);
      button.disabled = true;
      status.textContent = 'Sending…';
      try {
        const res = await fetch(endpoint, {
          method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(toBody[form.dataset.marketingForm](fields)),
        });
        if (res.ok) {
          form.hidden = true;
          const done = form.nextElementSibling;
          done.hidden = false;
          done.focus();
          return;
        }
        status.textContent = res.status === 429 ? 'Too many submissions. Please wait and try again.' : 'We could not submit this form. Please try again.';
      } catch (_) { status.textContent = 'We could not reach the server. Please try again.'; }
      button.disabled = false;
    });
  });

  /* Lazy widgets: loaded only when the hook exists, and only when visible */
  const lazy = (selector, loader) => {
    const els = $$(selector); if (!els.length) return;
    const io = new IntersectionObserver((entries, o) => {
      if (entries.some((x) => x.isIntersecting)) { o.disconnect(); loader(els); }
    }, { rootMargin: '200px' });
    els.forEach((el) => io.observe(el));
  };
  lazy('[data-cytoscape-graph]', async (els) => (await import(`${base}js/topology.js`)).init(els));
  lazy('[data-calendar]', async (els) => (await import(`${base}js/calendar.js`)).init(els));
})();

    /* Mobile nav slide-down transition */
    const nav = document.getElementById("primary-navigation");
    const mobileNavButton = document.querySelector("[data-mobile-nav-toggle]");

    const openMobileNav = () => {
      if (nav.hasAttribute("hidden")) nav.removeAttribute("hidden");
      requestAnimationFrame(() => nav.classList.add("nav-open"));
    };

    const closeMobileNav = () => {
      nav.classList.remove("nav-open");
      const transitionEndHandler = () => {
        nav.removeEventListener("transitionend", transitionEndHandler);
        nav.setAttribute("hidden", true);
        nav.style.removeProperty("max-height");
        if (mobileNavButton) mobileNavButton.focus();
      };
      const fallbackHandler = () => {
        nav.removeEventListener("transitionend", transitionEndHandler);
        nav.setAttribute("hidden", true);
        nav.style.removeProperty("max-height");
        if (mobileNavButton) mobileNavButton.focus();
      };
      nav.addEventListener("transitionend", transitionEndHandler);
      setTimeout(fallbackHandler, 350);
    };

    mobileNavButton.addEventListener("click", () => {
      if (nav.getAttribute("aria-expanded") === "true") {
        closeMobileNav();
      } else {
        openMobileNav();
      }
    });

    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target) && event.target !== mobileNavButton) {
        closeMobileNav();
      }
    });
