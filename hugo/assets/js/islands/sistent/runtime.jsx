// Sistent island runtime (P1-11 spike). Mounts registered demo components into
// <div data-sistent-demo="Name"> placeholders written by the `sistent-demo` shortcode,
// and keeps SistentThemeProvider in step with the site toggle (<html data-theme>).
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

export function mount(demos) {
  for (const el of document.querySelectorAll("[data-sistent-demo]")) {
    const Demo = demos[el.dataset.sistentDemo];
    if (!Demo) {
      console.warn(`sistent island: no demo named "${el.dataset.sistentDemo}"`);
      continue;
    }
    el.removeAttribute("aria-busy");
    createRoot(el).render(<Demo />);
  }
}
