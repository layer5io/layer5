/* Pure helpers for the cytoscape island (no DOM, no cytoscape import), unit-tested in scripts/test/islands-d.test.mjs. */

/* Stylesheet for graphs whose data file has no "style": theme tokens, read at runtime. */
export const DEFAULT_STYLE = [
  {
    selector: "node",
    style: {
      "background-color": "var(--accent)",
      label: "data(label)",
      color: "var(--text)",
      "font-size": 11,
      "text-valign": "bottom",
      "text-margin-y": 6,
    },
  },
  {
    selector: "edge",
    style: {
      width: 1.5,
      "line-color": "var(--muted)",
      "curve-style": "bezier",
      "target-arrow-shape": "triangle",
      "target-arrow-color": "var(--muted)",
    },
  },
];

/* Resolves "asset:<file>" (node icons, URLs from data-cytoscape-assets) and "var(--token)" (theme, via cssVar) values. */
export function resolveStyle(style, assets = {}, cssVar = () => "") {
  return (style || DEFAULT_STYLE).map(({ selector, style: s }) => ({
    selector,
    style: Object.fromEntries(
      Object.entries(s).map(([k, v]) => {
        if (typeof v !== "string") return [k, v];
        if (v.startsWith("asset:")) {
          const url = assets[v.slice(6)];
          if (!url) throw new Error(`cytoscape: no asset ${v.slice(6)}`);
          return [k, url];
        }
        const m = /^var\((--[\w-]+)\)$/.exec(v);
        return [k, m ? cssVar(m[1]) : v];
      }),
    ),
  }));
}

/* Layout options: a name or an object; never animated when the visitor prefers reduced motion. */
export function layoutOptions(layout, reduced) {
  const opts = {
    padding: 24,
    ...(typeof layout === "string"
      ? { name: layout }
      : layout || { name: "cose" }),
  };
  if (reduced) opts.animate = false;
  return opts;
}

/* True when a stylesheet uses theme tokens, so it must be re-resolved when the theme changes. */
export const usesTokens = (style) =>
  (style || DEFAULT_STYLE).some(({ style: s }) =>
    Object.values(s).some((v) => typeof v === "string" && v.startsWith("var(")),
  );
