---
name: "Stack"
title: Stack
component: stack
description: The Stack component is a layout utility that manages one-dimensional layouts with flexible spacing and alignment. Built on Flexbox, it provides an efficient way to arrange elements vertically or horizontally with consistent spacing.
slug: stack
url: /projects/sistent/components/stack/
componentName: stack
pageType: overview
type: sistent
sistent:
  group: components
  component: stack
  name: "Stack"
  heading: "Stack"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/stack/
  demos: stack
  baseline: true
---

Stack simplifies one-dimensional layouts by automatically handling spacing and direction. It eliminates manual margin adjustments, making it ideal for form fields, button groups, and navigation items.

<a id="Usage">
  <h2>Usage</h2>
</a>

<h3>Vertical Stack</h3>

By default, Stack arranges children vertically. Use the `spacing` prop to control gaps between elements.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineOverview1" />}}
</div>
</div>

<h3>Horizontal Stack</h3>

Set `direction="row"` to arrange children horizontally.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineOverview2" />}}
</div>
</div>

<a id="Customization">
  <h2>Customization</h2>
</a>

Stack provides several props for customization, including spacing, direction, dividers, and responsive behavior. These options make it flexible for various layout requirements.

<h3>Responsive Direction</h3>

The `direction` prop accepts responsive values, allowing the stack to change direction based on screen size:

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineOverview3" />}}
</div>
</div>

<h3>Dividers</h3>

Use the `divider` prop to add visual separation between elements.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineOverview4" />}}
</div>
</div>
