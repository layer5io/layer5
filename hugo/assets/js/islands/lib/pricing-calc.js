/* Pure pricing logic for the /pricing/ island (Gatsby master src/utils/currencies.js and
   components/Pricing/PricingAddons/index.js). Prices are USD; cur = { code, symbol, rate } from data/pricing/currencies.yaml.
   Unit tested in scripts/test/data-widget.test.mjs. */

/* formatAndConvertPrice: "€232.20", "₹1,413.12", "$64.00". */
export const money = (usd, cur) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: cur.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(usd * cur.rate);

/* PlanCard formatPrice: the converted amount without symbol or separators, as a number ("16", "13.76", "1413.12"). */
export const planPrice = (usd, cur) =>
  String(parseFloat(money(usd, cur).replace(/[^0-9.]/g, "")));

/* formatSliderPrice: "$64", "€0.93", "₹95.39". */
export function sliderPrice(usd, cur) {
  const v = usd * cur.rate;
  const s = v.toFixed(2);
  return `${cur.symbol}${s.endsWith(".00") ? Math.floor(v) : s}`;
}

const per = (opt, yearly) => (yearly ? opt.yearly : opt.monthly);

/* Everything the add-ons panel shows for state s = { addon, practical, idx, users, yearly }:
   lines (label, usd), enterprise usd, total usd, subscribe link. Mirrors the React component's effects. */
export function addonTotals(data, s) {
  const addon = data.addons.find((a) => a.id === s.addon);
  if (!addon) return null;
  const users = s.users > 0 ? s.users : 1;
  const enterprise = per(data.enterprise, s.yearly) * users;
  const lines = [];
  let link = "#";
  if (addon.id === "academy") {
    const [theory, practical] = addon.sub_addons;
    const t = theory.pricing[s.idx];
    lines.push({
      label: `${theory.name} × ${t.learners}`,
      usd: per(t, s.yearly) * t.learners,
    });
    if (s.practical && practical.pricing[s.idx]) {
      const p = practical.pricing[s.idx];
      lines.push({
        label: `${practical.name} × ${p.learners}`,
        usd: per(p, s.yearly) * p.learners,
      });
    }
    const target = s.practical ? practical : theory;
    const cadence = s.yearly ? "yearly" : "monthly";
    const learners = target.pricing[s.idx] && target.pricing[s.idx].learners;
    const hit = (target.plan_links || []).find(
      (l) => l.cadence === cadence && l.learners === learners,
    );
    if (hit) link = hit.url;
  } else {
    const o = addon.pricing[s.idx];
    lines.push({
      label: `${addon.name} × ${o.units}`,
      usd: per(o, s.yearly) * o.units,
    });
  }
  return {
    lines,
    enterprise,
    total: lines.reduce((sum, l) => sum + l.usd, 0) + enterprise,
    link,
  };
}

/* Slider marks and value label for the selected add-on: [{ top, sub[] }], tip(idx). */
export function sliderModel(addon, s, cur) {
  const period = s.yearly ? "/year" : "/month";
  if (addon.id === "academy") {
    const target = addon.sub_addons[s.practical ? 1 : 0];
    const mult = s.practical ? 2 : 1;
    return {
      marks: target.pricing.map((o) => ({
        top: o.learners.toLocaleString("en-US"),
        sub: [
          sliderPrice(per(o, s.yearly) * mult, cur),
          `${target.unit_singular}/${s.yearly ? "year" : "month"}`,
        ],
      })),
      tip: (i) => {
        const o = target.pricing[i];
        return `${o.learners} learners - ${money(per(o, s.yearly) * o.learners * mult, cur)}${period}`;
      },
    };
  }
  const unit = addon.unit_label.slice(0, -1);
  return {
    marks: addon.pricing.map((o) => ({
      top: String(o.units),
      sub: [sliderPrice(per(o, s.yearly) * o.units, cur)],
    })),
    tip: (i) => {
      const o = addon.pricing[i];
      return `${o.units} ${unit} - ${money(per(o, s.yearly) * o.units, cur)}${period}`;
    },
  };
}

/* Second line of a priced add-on in the picker: "$64.00 per Server/month". */
export const optionDesc = (addon, yearly, cur) =>
  `${money(yearly ? addon.yearly : addon.monthly, cur)} per ${addon.unit_label.slice(0, -1)}${yearly ? "/year" : "/month"}`;

export const disclaimer = (yearly) =>
  `*Prices shown are ${yearly ? "annual" : "monthly"} subscription costs. ${
    yearly
      ? "Monthly subscriptions are available at standard rates."
      : "Annual subscriptions receive a 15% discount."
  } Contact our sales team for enterprise pricing and custom configurations.`;
