// Sistent island runtime (shared by every /projects/sistent/* page through docs.jsx). Mounts registered demo
// components into <div data-sistent-demo="Name" data-sistent-set="module"> placeholders written by the
// `sistent-demo` shortcode, and keeps SistentThemeProvider in step with the site toggle (<html data-theme>).
import React, { useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { Box, SistentThemeProvider } from "@sistent/sistent";

const html = document.documentElement;
const getMode = () => (html.dataset.theme === "dark" ? "dark" : "light");
const subscribe = (onChange) => {
  const mo = new MutationObserver(onChange);
  mo.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};

// Stand-in for Gatsby's useStyledDarkMode(): live site theme, re-renders on toggle.
export const useStyledDarkMode = () => ({ isDark: useSyncExternalStore(subscribe, getMode) === "dark" });

// Same contract as src/sections/Projects/Sistent/theme-wrapper.js. SistentThemeProvider
// memoizes its theme on `initialMode`, so a new mode re-themes the demo in place.
export const ThemeWrapper = ({ children }) => {
  const { isDark } = useStyledDarkMode();
  return <SistentThemeProvider initialMode={isDark ? "dark" : "light"}>{children}</SistentThemeProvider>;
};

// Same as ActionBox in src/sections/Projects/Sistent/sistent.style.js.
export const ActionBox = ({ children }) => (
  <Box sx={{ display: "flex", justifyContent: "end", width: "100%", gap: "1rem" }}>{children}</Box>
);

// sets: { button: { DemoName: Component, ... }, avatarGroup: {...} } (one entry per demos/<set>.jsx module;
// a placeholder's data-sistent-set "avatar-group" matches the key avatarGroup).
// A placeholder without data-sistent-set (or with an unknown set) is looked up in every module.
export function mount(sets) {
  const camel = (s) => String(s || "").replace(/-+([a-z0-9])/g, (_, c) => c.toUpperCase());
  const find = (set, name) => {
    const own = sets[camel(set)];
    if (own && typeof own[name] === "function") return own[name];
    for (const mod of Object.values(sets)) if (typeof mod[name] === "function") return mod[name];
    return null;
  };
  for (const el of document.querySelectorAll("[data-sistent-demo]")) {
    const { sistentDemo: name, sistentSet: set } = el.dataset;
    const Demo = find(set, name);
    el.removeAttribute("aria-busy");
    if (!Demo) {
      console.warn(`sistent island: no demo named "${name}"${set ? ` in "${set}"` : ""}`);
      continue;
    }
    createRoot(el).render(<Demo />);
  }
}
