/* Cytoscape graphs (partials/cytoscape.html: the {{< topology >}} shortcode and the Kanvas design banner, ported from
   Gatsby master src/sections/Kanvas/Kanvas-design/cytoscapeCanvas.js). Draws each [data-cytoscape] graph with npm
   cytoscape + cytoscape-cose-bilkent once it nears the viewport. Nodes drag, wheel zooms and the canvas pans unless
   the graph's "options" turn that off, as on live. Reduced motion: the layout is not animated. */
import cytoscape from "cytoscape";
import coseBilkent from "cytoscape-cose-bilkent";
import { whenVisible, reducedMotion, onThemeChange, css } from "./lib/dom.js";
import {
  resolveStyle,
  layoutOptions,
  usesTokens,
} from "./lib/cytoscape-graph.js";

cytoscape.use(coseBilkent);

whenVisible("[data-cytoscape]", (el) => {
  let graph;
  let assets;
  try {
    graph = JSON.parse(el.dataset.cytoscape);
    assets = JSON.parse(el.dataset.cytoscapeAssets || "{}");
  } catch {
    return;
  } // the server-rendered fallback stays
  el.replaceChildren(); // drop the no-JS still image
  const cy = cytoscape({
    container: el,
    elements: graph.elements,
    style: resolveStyle(graph.style, assets, css),
    layout: layoutOptions(graph.layout, reducedMotion()),
    ...graph.options,
  });
  if (usesTokens(graph.style))
    onThemeChange(() => cy.style(resolveStyle(graph.style, assets, css)));
  el.classList.add("is-ready");
});
