---
name: "Divider"
title: Divider
component: divider
description: The Divider component renders a thin line that separates content within lists, layouts, and sections, providing a subtle way to reinforce visual hierarchy and improve scannability.
slug: divider
url: /projects/sistent/components/divider/
componentName: divider
pageType: overview
type: sistent
sistent:
  group: components
  component: divider
  name: "Divider"
  heading: "Divider"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/divider/
  demos: divider
  baseline: true
---

Dividers help organize content and improve scannability by separating groups of related elements. Use them sparingly to maintain visual clarity without creating unnecessary noise.

<a id="Variants">
  <h2>Variants</h2>
</a>

The Divider component supports three variants: `fullWidth` (default), `inset`, and `middle`.

<h3>Full Width</h3>

The default variant spans the full width of its container.

<div class="row image-container">
{{< sistent-demo name="InlineOverview1" />}}
</div>

<h3>Inset</h3>

The `inset` variant adds left padding, useful when aligning with indented list items.

<div class="row image-container">
{{< sistent-demo name="InlineOverview2" />}}
</div>

<h3>Middle</h3>

The `middle` variant shortens the divider on both sides.

<div class="row image-container">
{{< sistent-demo name="InlineOverview3" />}}
</div>

<a id="Orientation">
  <h2>Orientation</h2>
</a>

Use the `orientation` prop to render vertical dividers. Vertical dividers are useful for separating items in toolbars or button groups.

<div class="row image-container">
{{< sistent-demo name="InlineOverview4" />}}
</div>

<a id="With-Text">
  <h2>Divider with Text</h2>
</a>

You can center an element between divider lines using children. Use the `textAlign` prop to align the content.

<div class="row image-container">
{{< sistent-demo name="InlineOverview5" />}}
</div>
<a id="List-Divider">
  <h2>List Divider</h2>
</a>

When using the Divider to separate items in a list, render it as an `<li>` using the `component` prop.

<div class="row image-container">
{{< sistent-demo name="InlineOverview6" />}}
</div>
