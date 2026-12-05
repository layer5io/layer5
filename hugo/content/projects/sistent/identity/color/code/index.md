---
title: "Color Code"
description: "Colors when accurately applied can be a potent tool that enables designers and developers to implement solutions with speed and efficiency. Here are a couple of things to keep in mind."
styles: [sistent-pages]
sistent:
  baseline: true   # live mounts a SistentThemeProvider here: its CssBaseline sets body font, color and background
  group: identity
  intro: h2
  heading: Color
  tab: code
  base: /projects/sistent/identity/color/
  body: sections/sistent/pages/color-code.html
# Gatsby: src/pages/projects/sistent/identity/color/code.js → sections/Projects/Sistent/identity/color/code.js.
# Each <!-- sp-table:KEY --> marker is replaced by the table for data/sistent/pages/color.yaml KEY.
---

These colors have been structured into tokens that represent specific values. These tokens will be arranged in a package to enable referencing and importing it into editor files for use. The tokens are grouped into categories to represent the ones that are directly usable in designs and those that are to be aliased by tokens used in designs. This makes for proper structure and consistent usage of color across all proposed and implemented designs. The only exception for usage of primitive tokens might be when applying color to illustrations.

<a id="Primitive Category"></a>

## Primitive Category

Since this category will not be used directly in designs, it does not have any role descriptions.

### Brand Colors

<!-- sp-table:brand_colors -->

### Greyscale Colors

<!-- sp-table:greyscale_colors -->

### Function Colors

<!-- sp-table:function_colors -->

<a id="Semantic Category"></a>

## Semantic Category

The semantic category has been sub-categorized into background, text, brand, border, and functions. Possibility for a few more categories exists as the need arises.

### Background Colors

<!-- sp-table:background_colors -->

### Text Colors

<!-- sp-table:text_colors -->

### Border Colors

<!-- sp-table:border_colors -->

### Component Colors

Tokens here are component specific and must be used only for the component that they are referencing.

<!-- sp-table:component_colors -->
