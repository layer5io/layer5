// Live demo on /projects/sistent/getting-started/about/, copied verbatim from
// src/sections/Projects/Sistent/getting-started/about/index.js (master 9073392136).
// Only the imports differ: useStyledDarkMode comes from the island runtime.
import React from "react";
import { SistentThemeProvider, Button } from "@sistent/sistent";
import { useStyledDarkMode } from "../runtime.jsx";

export const PagesAboutButtons = () => {
  const { isDark } = useStyledDarkMode();
  return (
    <SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
      <Button variant="contained">Filled</Button>
      <Button variant="outlined">Outlined</Button>
      <Button variant="text">Text</Button>
    </SistentThemeProvider>
  );
};
