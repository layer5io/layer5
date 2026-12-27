/* Carousel island (P4): the one slider for the whole site, replacing react-slick, Swiper and reusecore/SlickSlider.
   Markup is server-rendered and works without JS (a CSS scroll-snap track, or the first slide shown); this adds
   prev/next buttons, dots, autoplay, keyboard and swipe. Declare it with {{ partial "island.html" (dict "page" … "name"
   "carousel") }} next to the markup, and configure each instance on its root element:

   data-carousel="scroll|swap|stack"   scroll: slides scroll-snap in [data-carousel-track] (several per view).
                                       swap: one slide shows at a time (the others `hidden`, or see active-class).
                                       stack: Swiper "cards" deck; each slide gets its depth (0 = top) via
                                       data-carousel-stack="<class prefix>" (class prefix + depth) or "@<attr>".
   data-carousel-slides="<selector>"  slides (default: the children of [data-carousel-track])
   data-carousel-label="…"            accessible name (default: the root's aria-label)
   data-carousel-autoplay="<ms>"      autoplay interval; never under prefers-reduced-motion; pauses on hover and focus
   data-carousel-loop                 wrap around (react-slick infinite: true)
   data-carousel-rewind               autoplay goes back to the first slide after the last (Swiper autoplay, no loop)
   data-carousel-stop-on-interact     user navigation stops autoplay (Swiper disableOnInteraction)
   data-carousel-center               center the current slide (scroll mode)
   data-carousel-arrows="[media]"     add prev/next buttons, shown while the media query matches (empty: always);
   data-carousel-arrows-sr            … visually hidden until focused (live has off-screen arrows)
   data-carousel-arrows-slick         … drawn like slick-theme's default ← → (a 20px circle with an arrow cut out)
   data-carousel-dots="[media]"       add dot buttons, shown while the media query matches (empty: always)
   data-carousel-media="<query>"      the carousel only runs while this matches (react-slick "unslick")
   data-carousel-active-class="…"     swap mode: toggle this class (and aria-hidden) instead of `hidden`; scroll mode:
                                      mark the current slide with it
   data-carousel-wheel                mouse wheel changes slides (Swiper Mousewheel), released at the ends
   data-carousel-start="<k>"         scroll mode with loop: slide k (negative: from the end) comes first, by moving slides
                                      from the front of the track to its back, as react-slick initialSlide / its clones
   [data-carousel-clone]              server-rendered stand-ins for react-slick clones; removed (rotation replaces them)
   data-carousel-reveal               hovering a slide the viewport clips scrolls it into place (Books-grid slideIfClipped)
   data-carousel-click                clicking a slide, or Enter / Space on the deck, shows the next one (pop-out decks)
   Existing controls inside the root: [data-carousel-prev], [data-carousel-next], [data-carousel-dot] (in order). */
import { $$, reducedMotion } from "./lib/dom.js";
import {
  stops,
  nearest,
  step,
  swipeStep,
  stackOffset,
  ms,
} from "./lib/carousel-core.mjs";

const mq = (q) => !q || window.matchMedia(q).matches;
let uid = 0;

function carousel(root) {
  if (root.classList.contains("c-ready")) return;
  const opt = (n) => root.getAttribute(`data-carousel-${n}`);
  const has = (n) => root.hasAttribute(`data-carousel-${n}`);
  const mode = root.dataset.carousel || "scroll";
  const track = root.querySelector("[data-carousel-track]") || root;
  $$("[data-carousel-clone]", root).forEach((c) => c.remove());
  const slides = opt("slides") ? $$(opt("slides"), root) : [...track.children];
  const n = slides.length;
  if (n < 2) return;
  const scroll = mode === "scroll";
  const loop = has("loop");
  const rm = reducedMotion();
  const activeClass = opt("active-class");
  const stack = opt("stack") || "";
  const live = () => mq(opt("media"));

  /* Accessibility: carousel region, labelled slides ("n of m"), a focusable element for the arrow keys. */
  if (!root.id) root.id = `carousel-${(uid += 1)}`;
  if (!track.id) track.id = `${root.id}-track`;
  root.setAttribute("aria-roledescription", "carousel");
  if (!root.hasAttribute("role")) root.setAttribute("role", "region");
  const label = opt("label");
  if (label) root.setAttribute("aria-label", label);
  else if (
    !root.hasAttribute("aria-label") &&
    !root.hasAttribute("aria-labelledby")
  )
    root.setAttribute("aria-label", "Carousel");
  slides.forEach((s, i) => {
    s.ci = i;
    s.classList.add("c-slide");
    // A slide that is itself a link or button keeps its role and its own name (a group role would hide the link from
    // screen readers, and "n of m" would replace its name).
    if (s.matches("a[href], button")) return;
    // A <li> keeps its listitem role (a role=group child would break the <ul>, axe "list"); others become groups.
    if (!s.hasAttribute("role") && s.tagName !== "LI")
      s.setAttribute("role", "group");
    s.setAttribute("aria-roledescription", "slide");
    if (!s.hasAttribute("aria-label"))
      s.setAttribute("aria-label", `${i + 1} of ${n}`);
  });
  const focusEl = scroll ? track : root;
  if (!focusEl.hasAttribute("tabindex")) focusEl.tabIndex = 0;

  /* ---- State ---- */
  let cur = 0; // logical index of the current slide (swap/stack) or of the slide at the current stop (scroll)
  let list = [{ i: 0, t: 0 }];

  const domSlides = () =>
    opt("slides") ? $$(opt("slides"), root) : [...track.children];
  const measure = () => {
    const tr = track.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
    const els = domSlides();
    const targets = els.map((e) => {
      const r = e.getBoundingClientRect();
      const start = r.left - tr.left + track.scrollLeft - pad;
      return has("center")
        ? start + r.width / 2 - track.clientWidth / 2
        : start;
    });
    list = stops(targets, track.scrollWidth - track.clientWidth);
    return els;
  };
  const scrollIndex = () => nearest(list, track.scrollLeft);
  const count = () => (scroll && !loop ? list.length : n);

  /* Logical index → dot index: scroll mode without loop has one dot per stop. */
  const dotIndex = () => (scroll && !loop ? scrollIndex() : cur);

  /* ---- Controls ---- */
  const dotsWanted = has("dots");
  let dotsBox = null;
  let dots = $$("[data-carousel-dot]", root);
  const own = !dots.length;
  const dotClass = dots.find((d) => d.classList.contains("active"))
    ? "active"
    : "is-active";
  const buildDots = () => {
    if (!dotsWanted || !own) return;
    const k = count();
    if (dotsBox && dots.length === k) return;
    if (!dotsBox) {
      dotsBox = document.createElement("div");
      dotsBox.className = "c-dots";
      dotsBox.setAttribute("role", "group");
      dotsBox.setAttribute("aria-label", "Choose slide");
      root.append(dotsBox);
    }
    dotsBox.innerHTML = Array.from(
      { length: k },
      (_, i) =>
        `<button type="button" class="c-dot" aria-controls="${track.id}" aria-label="Go to slide ${i + 1}"></button>`,
    ).join("");
    dots = [...dotsBox.children];
    dots.forEach((d, i) =>
      d.addEventListener("click", () => {
        interact();
        goDot(i);
      }),
    );
  };
  if (!own) {
    dots.forEach((d, i) => {
      d.addEventListener("click", () => {
        interact();
        goDot(i);
      });
      if (d.tagName === "BUTTON") return;
      /* A decorative dot (e.g. <li>) becomes a keyboard-operable button. */
      d.setAttribute("role", "button");
      d.tabIndex = 0;
      d.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          d.click();
        }
      });
    });
  }

  let prev = root.querySelector("[data-carousel-prev]");
  let next = root.querySelector("[data-carousel-next]");
  if (!prev && has("arrows")) {
    const mk = (dir) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `c-arrow c-arrow--${dir}${has("arrows-sr") ? " c-arrow--sr" : ""}${has("arrows-slick") ? " c-arrow--slick" : ""}`;
      b.setAttribute("aria-controls", track.id);
      b.setAttribute(
        "aria-label",
        dir === "prev" ? "Previous slide" : "Next slide",
      );
      b.innerHTML = has("arrows-slick")
        ? `<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="M10 0a10 10 0 1 0 0 20a10 10 0 1 0 0-20z${dir === "prev" ? "M4.5 10l5-5v3.2h6v3.6h-6V15z" : "M15.5 10l-5-5v3.2h-6v3.6h6V15z"}"/></svg>`
        : `<span aria-hidden="true">${dir === "prev" ? "‹" : "›"}</span>`;
      return b;
    };
    prev = mk("prev");
    next = mk("next");
    root.append(prev, next);
  }
  /* aria-disabled rather than disabled, so a focused button keeps focus at either end. */
  [prev, next].forEach((b) => {
    if (b) {
      b.disabled = false;
      b.removeAttribute("hidden");
    }
  });
  prev?.addEventListener("click", () => {
    if (prev.getAttribute("aria-disabled") !== "true") {
      interact();
      move(-1);
    }
  });
  next?.addEventListener("click", () => {
    if (next.getAttribute("aria-disabled") !== "true") {
      interact();
      move(1);
    }
  });

  /* ---- Render state ---- */
  const update = () => {
    if (scroll) {
      const els = domSlides();
      cur = els[list[scrollIndex()].i]?.ci ?? 0;
    }
    if (activeClass)
      slides.forEach((s) => s.classList.toggle(activeClass, s.ci === cur));
    const di = dotIndex();
    dots.forEach((d, i) => {
      const on = i === di;
      if (d.getAttribute("role") === "tab")
        d.setAttribute("aria-selected", String(on));
      else if (d.hasAttribute("aria-pressed"))
        d.setAttribute("aria-pressed", String(on));
      else if (on) d.setAttribute("aria-current", "true");
      else d.removeAttribute("aria-current");
      d.classList.toggle(dotClass, on);
    });
    const atStart = scroll ? scrollIndex() === 0 : cur === 0;
    const atEnd = scroll ? scrollIndex() === list.length - 1 : cur === n - 1;
    if (prev) prev.setAttribute("aria-disabled", String(!loop && atStart));
    if (next) next.setAttribute("aria-disabled", String(!loop && atEnd));
    /* The focused arrow just reached its end (and may hide): move focus to the other one. */
    const ae = document.activeElement;
    if (
      prev &&
      next &&
      (ae === prev || ae === next) &&
      ae.getAttribute("aria-disabled") === "true"
    )
      (ae === prev ? next : prev).focus({ preventScroll: true });
    const on = live();
    if (dotsBox) dotsBox.hidden = !(on && mq(opt("dots")));
    if (prev && prev.classList.contains("c-arrow"))
      prev.hidden = next.hidden = !(on && mq(opt("arrows")));
  };

  const show = (i, init) => {
    if (!init) root.classList.add("c-anim");
    const had =
      root.contains(document.activeElement) && document.activeElement !== root;
    cur = i;
    slides.forEach((s) => {
      const on = s.ci === i;
      if (mode === "stack") {
        const k = stackOffset(s.ci, i, n);
        if (stack.startsWith("@")) s.setAttribute(stack.slice(1), k);
        else {
          [...s.classList].forEach((c) => {
            if (c.startsWith(stack) && /^\d+$/.test(c.slice(stack.length)))
              s.classList.remove(c);
          });
          s.classList.add(stack + k);
        }
        if (on) s.removeAttribute("aria-hidden");
        else s.setAttribute("aria-hidden", "true");
      } else if (activeClass) {
        if (on) s.removeAttribute("aria-hidden");
        else s.setAttribute("aria-hidden", "true");
      } else s.hidden = !on;
    });
    /* Focus was inside a slide that is now hidden: keep it on the carousel. */
    if (had && !root.contains(document.activeElement))
      root.focus({ preventScroll: true });
    if (
      had &&
      document.activeElement &&
      document.activeElement.closest('[aria-hidden="true"]')
    )
      root.focus({ preventScroll: true });
    update();
  };

  /* Scroll mode with loop: move the slide at one end to the other end using an anchor delta so variable-width tracks
     stay pixel-aligned, with scroll-snap temporarily paused to prevent browser jump/cancel glitches. */
  let tweenRaf = 0;
  let tweenTarget = null;
  const cancelScroll = () => {
    if (tweenRaf) {
      cancelAnimationFrame(tweenRaf);
      tweenRaf = 0;
    }
  };
  const rotate = (dir) => {
    const els = measure();
    if (els.length < 2) return;
    const anchor = els[dir > 0 ? 1 : 0];
    const before = anchor.getBoundingClientRect().left;
    const prevSnap = track.style.scrollSnapType;
    track.style.scrollSnapType = "none";
    const keep = document.activeElement;
    if (dir > 0) track.append(els[0]);
    else track.prepend(els[els.length - 1]);
    const delta = anchor.getBoundingClientRect().left - before;
    if (delta) {
      track.scrollLeft += delta;
      if (tweenTarget !== null) tweenTarget += delta;
    }
    if (keep && keep !== document.activeElement && root.contains(keep))
      keep.focus({ preventScroll: true });
    track.style.scrollSnapType = prevSnap;
    measure();
  };
  const scrollTo = (t) => {
    if (tweenRaf) {
      cancelAnimationFrame(tweenRaf);
      tweenRaf = 0;
    }
    if (rm) {
      tweenTarget = null;
      track.style.scrollSnapType = "";
      track.scrollTo({ left: t, behavior: "auto" });
      return;
    }
    const from = track.scrollLeft;
    const dist = t - from;
    if (Math.abs(dist) < 1) {
      tweenTarget = null;
      track.style.scrollSnapType = "";
      return;
    }
    const duration = ms(opt("speed")) || 350;
    const t0 = performance.now();
    tweenTarget = t;
    track.style.scrollSnapType = "none";
    const frame = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      // Ease-out starts moving on frame 1 so rapid clicks feel immediate instead of stalling in an ease-in dead zone.
      const eased = 1 - (1 - p) ** 3;
      track.scrollLeft = from + dist * eased;
      if (p < 1) {
        tweenRaf = requestAnimationFrame(frame);
      } else {
        tweenRaf = 0;
        tweenTarget = null;
        track.style.scrollSnapType = "";
        update();
      }
    };
    tweenRaf = requestAnimationFrame(frame);
  };

  function move(delta, auto) {
    if (scroll) {
      let els = measure();
      let k =
        tweenTarget !== null ? nearest(list, tweenTarget) : scrollIndex();
      if (loop && delta > 0) {
        const trLeft = track.getBoundingClientRect().left;
        let guard = 0;
        while (
          guard < n &&
          (k === list.length - 1 ||
            (k > 0 && els[0].getBoundingClientRect().right <= trLeft + 1))
        ) {
          rotate(1);
          els = measure();
          k = tweenTarget !== null ? nearest(list, tweenTarget) : scrollIndex();
          guard += 1;
        }
      } else if (loop && delta < 0 && k === 0) {
        rotate(-1);
        k = tweenTarget !== null ? nearest(list, tweenTarget) : scrollIndex();
      }
      const t = step(k, delta, list.length, false);
      if (t === k && auto && has("rewind")) scrollTo(0);
      else scrollTo(list[t].t);
    } else {
      let t = step(cur, delta, n, loop);
      if (t === cur && auto && has("rewind")) t = 0;
      show(t);
    }
  }
  function goDot(i) {
    if (!scroll) {
      show(i);
      return;
    }
    measure();
    if (!loop) {
      scrollTo(list[i].t);
      return;
    }
    for (let guard = 0; guard < n; guard += 1) {
      const els = domSlides();
      const pos = els.findIndex((e) => e.ci === i);
      const k = list.findIndex((s) => s.i === pos);
      if (k >= 0) {
        scrollTo(list[k].t);
        return;
      }
      rotate(1);
    }
  }

  /* ---- Input ---- */
  root.addEventListener("keydown", (e) => {
    if (
      !live() ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)
    )
      return;
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) {
      e.preventDefault();
      interact();
      move(d);
      return;
    }
    if (
      has("click") &&
      (e.key === "Enter" || e.key === " ") &&
      e.target === root
    ) {
      e.preventDefault();
      interact();
      move(1);
      return;
    }
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      interact();
      goDot(e.key === "Home" ? 0 : count() - 1);
    }
  });
  let swiped = false;
  if (!scroll) {
    /* Swipe (scroll mode swipes natively). */
    let x0 = null;
    let y0 = 0;
    let lastX = 0;
    let lastY = 0;
    let activeId = null;
    const resetSwipe = () => {
      x0 = null;
      activeId = null;
    };
    const finishSwipe = (x, y) => {
      if (x0 === null) return;
      const dx = x - x0;
      const dy = y - y0;
      resetSwipe();
      const dir = swipeStep(dx, dy);
      swiped = dir !== 0;
      if (swiped) {
        interact();
        move(dir);
      }
    };
    root.addEventListener("pointerdown", (e) => {
      if (!live()) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      swiped = false;
      if (
        e.target.closest(
          "[data-carousel-dot], [data-carousel-prev], [data-carousel-next]",
        )
      )
        return;
      if (activeId !== null && e.pointerId !== activeId) return;
      activeId = e.pointerId;
      x0 = lastX = e.clientX;
      y0 = lastY = e.clientY;
      if (
        mode === "stack" &&
        e.pointerType !== "mouse" &&
        e.pointerId !== undefined
      ) {
        try {
          root.setPointerCapture(e.pointerId);
        } catch {}
      }
    });
    window.addEventListener("pointermove", (e) => {
      if (x0 === null || e.pointerId !== activeId) return;
      if (e.pointerType === "mouse" && e.buttons === 0) {
        resetSwipe();
        return;
      }
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener("pointerup", (e) => {
      if (x0 !== null && e.pointerId === activeId)
        finishSwipe(e.clientX, e.clientY);
    });
    window.addEventListener("pointercancel", (e) => {
      if (x0 === null || e.pointerId !== activeId) return;
      if (mode === "stack") finishSwipe(lastX, lastY);
      else resetSwipe();
    });
    root.addEventListener("dragstart", (e) => e.preventDefault());
    root.addEventListener(
      "click",
      (e) => {
        if (!swiped) return;
        swiped = false;
        if (e.detail > 0) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
  }
  if (has("click"))
    slides.forEach((s) =>
      s.addEventListener("click", () => {
        if (swiped) {
          swiped = false;
          return;
        }
        interact();
        move(1);
      }),
    );
  if (scroll && has("reveal")) {
    slides.forEach((s) =>
      s.addEventListener("mouseenter", () => {
        const r = s.getBoundingClientRect();
        const v = track.getBoundingClientRect();
        if (r.right <= v.right - 2 && r.left >= v.left + 2) return;
        const els = measure();
        const pos = els.indexOf(s);
        const k = list.findIndex((x) => x.i >= pos);
        scrollTo(list[k < 0 ? list.length - 1 : k].t);
      }),
    );
  }
  if (has("wheel")) {
    let last = 0;
    root.addEventListener(
      "wheel",
      (e) => {
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        const dir = d > 0 ? 1 : -1;
        if (
          !d ||
          (!loop && ((dir < 0 && cur === 0) || (dir > 0 && cur === n - 1)))
        )
          return;
        e.preventDefault();
        if (Date.now() - last < 600) return;
        last = Date.now();
        interact();
        move(dir);
      },
      { passive: false },
    );
  }
  if (scroll) {
    let raf = 0;
    track.addEventListener(
      "scroll",
      () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(update);
      },
      { passive: true },
    );
  }
  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (scroll) measure();
      buildDots();
      update();
    }, 100);
  });

  /* ---- Autoplay ---- */
  const delay = rm ? 0 : ms(opt("autoplay"));
  let stopped = false;
  let hover = false;
  let focus = false;
  let touched = 0;
  let visible = true;
  function interact() {
    touched = Date.now();
    if (has("stop-on-interact")) stopped = true;
  }
  if (delay) {
    root.addEventListener("mouseenter", () => {
      hover = true;
    });
    root.addEventListener("mouseleave", () => {
      hover = false;
    });
    root.addEventListener("focusin", () => {
      focus = true;
    });
    root.addEventListener("focusout", (e) => {
      if (!root.contains(e.relatedTarget)) focus = false;
    });
    root.addEventListener("pointerdown", () => {
      touched = Date.now();
      if (has("stop-on-interact")) stopped = true;
    });
    if ("IntersectionObserver" in window)
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
      }).observe(root);
    setInterval(() => {
      if (
        stopped ||
        hover ||
        focus ||
        !visible ||
        document.hidden ||
        !live() ||
        !root.offsetParent ||
        Date.now() - touched < delay
      )
        return;
      move(1, true);
    }, delay);
  }

  const start = +opt("start") || 0;
  if (scroll && loop && start && live()) {
    const els = domSlides();
    const k = ((start % n) + n) % n;
    track.append(...els.slice(0, k));
  }
  if (scroll) measure();
  buildDots();
  if (scroll) update();
  else show(0, true);
  root.classList.add("c-ready");
}

$$("[data-carousel]").forEach(carousel);
