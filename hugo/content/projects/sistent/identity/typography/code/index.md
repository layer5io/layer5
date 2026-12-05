---
title: "Typography Code"
description: "Most of the information that is present in a user interface for the purpose of passing information across is represented via typography. Correct typography structure and appropriate application is important in all interfaces."
styles: [sistent-pages]
sistent:
  baseline: true   # live mounts a SistentThemeProvider here: its CssBaseline sets body font, color and background
  group: identity
  intro: h2
  heading: Typography
  tab: code
  base: /projects/sistent/identity/typography/
  body: sections/sistent/pages/typography-code.html
# Gatsby: src/pages/projects/sistent/identity/typography/code.js → sections/Projects/Sistent/identity/typography/code.js.
# <!-- sp-table:primitive --> / <!-- sp-table:semantic --> are replaced by tables from data/sistent/pages/typography.yaml.
---

The different fonts are referenced using unique token names to achieve uniform application of the texts in different use cases across multiple platforms. These tokens, just like the color, are split into primitive and semantic categories.

<a id="Primitive Category"></a>

## Primitive Category

This category refers to the seven sizes that were chosen as typesets from the major third ratio. They form the foundation for all the other fonts generated and used across the typography system. Since these tokens lack complete styling however, they are should not be used directly in designs and as such do not have any roles ascribed to them. However, if a new role emerges and the need for a new token arises, these typesets, serve as the reference size for any new font to be created.

<!-- sp-table:primitive -->

<a id="Semantic Category"></a>

## Semantic Category

The fonts in this category have specifications that make them suitable for certain use cases either across all platforms or in any given platform.

<!-- sp-table:semantic -->
