---
name: "Grid"
title: Grid
component: grid
description: The responsive layout grid adapts to screen size and orientation, ensuring consistency across layouts. It uses CSS Flexbox for high flexibility and provides a 12-column system with customizable breakpoints.
slug: grid
url: /projects/sistent/components/grid/
componentName: grid
pageType: overview
type: sistent
sistent:
  group: components
  component: grid
  name: "Grid"
  heading: "Grid"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/grid/
  demos: grid
  baseline: true
---

The Grid component works well for layouts with a known number of columns. The columns can be configured with multiple breakpoints to specify the column span of each child. It uses CSS Flexbox rather than CSS Grid for high flexibility and is always a flex item.

<a id="Basic Grid">
  <h2>Basic Grid</h2>
</a>

To create a grid layout, you need a container. Use the container prop to create a grid container that wraps the grid items. Column widths are integer values between 1 and 12.

<div class="row image-container">
{{< sistent-demo name="InlineOverview1" />}}
</div>

<a id="Responsive Breakpoints">
  <h2>Responsive Breakpoints</h2>
</a>

Items may have multiple widths defined, causing the layout to change at defined breakpoints. Width values apply to all wider breakpoints, and larger breakpoints override those given to smaller breakpoints.

<div class="row image-container">
{{< sistent-demo name="InlineOverview2" />}}
</div>

<a id="Spacing">
  <h2>Spacing</h2>
</a>

Use the spacing prop to control the space between children. The spacing value can be any positive number or string, converted using the theme spacing helper.

<div class="row image-container">
{{< sistent-demo name="InlineOverview3" />}}
</div>

<a id="Auto Layout">
  <h2>Auto Layout</h2>
</a>

The auto-layout feature gives equal space to all items. When you set the width of one item, others automatically resize. Use "grow" for flexible sizing and "auto" for content-based sizing.

<div class="row image-container">
{{< sistent-demo name="InlineOverview4" />}}
</div>

<a id="Offset">
  <h2>Offset</h2>
</a>

The offset prop pushes an item to the right side of the grid. It accepts numbers for specific column offsets or "auto" to push items to the far right.

<div class="row image-container">
{{< sistent-demo name="InlineOverview5" />}}
</div>
