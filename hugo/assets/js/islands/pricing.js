/* /pricing/ island "pricing" (Gatsby master src/sections/Pricing/index.js + components/Pricing/PricingAddons):
   - currency picker (header) and Monthly/Yearly toggles (header + add-ons card, kept in sync): every plan price, the
     add-on picker and the add-ons totals re-render in the chosen currency and period, as the React state does;
   - Enterprise add-ons calculator: add-on listbox, Academy "Practical Learning" switch, tier slider (native range),
     Enterprise users, subtotal/total and the Subscribe link (plan links per cadence and learner tier).
   Server markup: partials/sections/pricing/{header,plan-cards,addons}.html; data as JSON in [data-pa-data].
   The feature-details toggles and FAQ filters stay in assets/js/sections/pricing.js. */
import { $, $$ } from "./lib/dom.js";
import {
  addonTotals,
  disclaimer,
  money,
  optionDesc,
  planPrice,
  sliderModel,
} from "./lib/pricing-calc.js";

const page = $(".pricing-page");
const root = $("[data-island=\"pricing-addons\"]");
const dataEl = root && $("[data-pa-data]", root);
if (page && dataEl) init(JSON.parse(dataEl.textContent));

function init(data) {
  const s = {
    yearly: false,
    cur: data.currencies[0],
    addon: null,
    practical: false,
    idx: 0,
    users: 1,
  };
  const q = (sel) => $(sel, root);
  const button = q("[data-pa-button]");
  const menu = q("[data-pa-menu]");
  const options = $$("[role=\"option\"]", menu);
  const field = button.parentElement;
  const academy = q("[data-pa-academy]");
  const slider = q("[data-pa-slider]");
  const range = q("[data-pa-range]");
  const tip = q("[data-pa-tip]");
  const marks = q("[data-pa-marks]");
  const summary = q("[data-pa-summary]");
  const users = q("[data-pa-users]");
  const practical = q("[data-pa-practical]");
  const byId = (id) => data.addons.find((a) => a.id === id);

  /* ---------- plan cards and toggles ---------- */
  function renderPlans() {
    const period = s.yearly ? "yearly" : "monthly";
    page.dataset.period = period;
    $$("[data-set-period]", page).forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.setPeriod === period)),
    );
    $$("[data-monthly]", page).forEach((el) => {
      const v = el.dataset[period];
      el.textContent =
        v !== "" && !Number.isNaN(Number(v)) ? planPrice(Number(v), s.cur) : v;
    });
    $$(".price-amount sup strong", page).forEach((el) => {
      el.textContent = s.cur.symbol;
    });
    $$(".price .currency", page).forEach((el) => {
      el.textContent = s.cur.code;
    });
  }

  /* ---------- add-on picker (listbox) ---------- */
  const open = () => {
    menu.hidden = false;
    button.setAttribute("aria-expanded", "true");
    field.classList.add("is-open");
    const sel = options.find((o) => o.dataset.id === s.addon) || options[0];
    focusOption(sel);
    menu.focus();
  };
  const close = (refocus) => {
    if (menu.hidden) return;
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
    field.classList.remove("is-open");
    if (refocus) button.focus();
  };
  const focusOption = (o) => {
    options.forEach((x) => x.classList.toggle("is-active", x === o));
    menu.setAttribute("aria-activedescendant", o.id);
    o.scrollIntoView({ block: "nearest" });
  };
  const choose = (o) => {
    s.addon = o.dataset.id;
    s.idx = 0;
    s.practical = false; // academy always starts with Theoretical Learning only
    if (practical) practical.checked = false;
    close(true);
    renderAddon();
  };
  button.disabled = false;
  button.addEventListener("click", () => (menu.hidden ? open() : close(true)));
  button.addEventListener("keydown", (e) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      open();
    }
  });
  menu.addEventListener("keydown", (e) => {
    const i = options.findIndex((o) => o.classList.contains("is-active"));
    const go = (n) => {
      e.preventDefault();
      focusOption(options[(n + options.length) % options.length]);
    };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(options.length - 1);
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(options[i]);
    } else if (e.key === "Escape" || e.key === "Tab") close(e.key === "Escape");
  });
  menu.addEventListener("click", (e) => {
    const o = e.target.closest("[role=\"option\"]");
    if (o) choose(o);
  });
  menu.addEventListener("mousemove", (e) => {
    const o = e.target.closest("[role=\"option\"]");
    if (o && !o.classList.contains("is-active")) focusOption(o);
  });
  document.addEventListener("click", (e) => {
    if (!field.contains(e.target)) close(false);
  });

  /* ---------- add-on panels ---------- */
  function renderAddon() {
    options.forEach((o) => {
      const a = byId(o.dataset.id);
      if (a.id !== "academy")
        $("[data-pa-desc]", o).textContent = optionDesc(a, s.yearly, s.cur);
      o.setAttribute("aria-selected", String(a.id === s.addon));
    });
    const addon = byId(s.addon);
    field.classList.toggle("is-filled", !!addon);
    const value = $("[data-pa-value]", button);
    value.replaceChildren();
    if (addon) {
      const o = options.find((x) => x.dataset.id === addon.id);
      value.append(...[...o.childNodes].map((n) => n.cloneNode(true)));
    }
    academy.hidden = !addon || addon.id !== "academy";
    slider.hidden = !addon;
    summary.hidden = !addon;
    if (!addon) return;
    slider.classList.toggle("pa-slider--academy", addon.id === "academy");
    q("[data-pa-note]").hidden = addon.id !== "academy";
    const model = sliderModel(addon, s, s.cur);
    range.max = String(model.marks.length - 1);
    range.value = String(s.idx);
    range.setAttribute(
      "aria-label",
      addon.id === "academy" ? "Learners" : addon.unit_label,
    );
    range.setAttribute("aria-valuetext", model.tip(s.idx));
    range.parentElement.style.setProperty(
      "--pa-fill",
      `${(s.idx / (model.marks.length - 1)) * 100}%`,
    );
    tip.textContent = model.tip(s.idx);
    marks.replaceChildren(
      ...model.marks.map((m, i) => {
        const li = document.createElement("li");
        li.className = `pa-mark${i <= s.idx ? " is-active" : ""}`;
        li.style.left = `${(i / (model.marks.length - 1)) * 100}%`;
        const top = document.createElement("span");
        top.className = "pa-mark__top";
        top.textContent = m.top;
        const sub = document.createElement("span");
        sub.className = "pa-mark__sub";
        m.sub.forEach((t, j) => {
          if (j) sub.append(document.createElement("br"));
          sub.append(t);
        });
        li.append(top, sub);
        li.addEventListener("click", () => {
          s.idx = i;
          renderAddon();
        });
        return li;
      }),
    );

    const t = addonTotals(data, s);
    const suffix = s.yearly ? "/yearly" : "/monthly";
    q("[data-pa-line=\"base\"]").textContent = t.lines[0].label;
    q("[data-pa-amt=\"base\"]").textContent =
      money(t.lines[0].usd, s.cur) + suffix;
    const extra = t.lines[1];
    q("[data-pa-row=\"practical\"]").hidden = !extra;
    if (extra) {
      q("[data-pa-line=\"practical\"]").textContent = extra.label;
      q("[data-pa-amt=\"practical\"]").textContent =
        money(extra.usd, s.cur) + suffix;
    }
    q("[data-pa-amt=\"users\"]").textContent =
      money(t.enterprise, s.cur) + suffix;
    q("[data-pa-amt=\"total\"]").textContent = money(t.total, s.cur);
    q("[data-pa-per]").textContent = suffix;
    q("[data-pa-link]").href = t.link;
    q("[data-pa-disclaimer]").textContent = disclaimer(s.yearly);
  }

  range.addEventListener("input", () => {
    s.idx = Number(range.value);
    renderAddon();
  });
  if (practical)
    practical.addEventListener("change", () => {
      s.practical = practical.checked;
      renderAddon();
    });
  users.addEventListener("input", () => {
    const v = parseInt(users.value, 10);
    if (Number.isNaN(v) || (v >= 1 && v <= 2500))
      s.users = v; // live accepts 1–2,500 (or empty = 1)
    else users.value = Number.isNaN(s.users) ? "" : String(s.users);
    renderAddon();
  });

  /* ---------- shared state ---------- */
  const select = $(".pricing-currency select");
  if (select) {
    select.addEventListener("change", () => {
      s.cur =
        data.currencies.find((c) => c.code === select.value) ||
        data.currencies[0];
      renderPlans();
      renderAddon();
    });
  }
  page.addEventListener("click", (e) => {
    const b = e.target.closest("[data-set-period]");
    if (!b) return;
    s.yearly = b.dataset.setPeriod === "yearly";
    renderPlans();
    renderAddon();
  });
  renderPlans();
  renderAddon();
}
