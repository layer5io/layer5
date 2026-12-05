---
title: Stack Guidance
component: stack
description: The Stack component is a layout utility that manages one-dimensional layouts with flexible spacing and alignment. Built on Flexbox, it provides an efficient way to arrange elements vertically or horizontally with consistent spacing.
slug: guidance
url: /projects/sistent/components/stack/guidance/
componentName: stack
pageType: guidance
type: sistent
sistent:
  group: components
  component: stack
  heading: "Stack"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/stack/
  demos: stack
  baseline: true
---

Stack is built on Flexbox and optimized for one-dimensional layouts. It excels at organizing elements in a single direction while maintaining consistent spacing.

<a id="Best Practices">
  <h2>Best Practices</h2>
</a>

<h3>Use Cases</h3>

Stack is ideal for:
- Form layouts with consistent vertical spacing
- Button groups arranged horizontally or vertically
- Navigation menus with proper spacing
- Card content stacking
- Lists with dividers

<h3>Stack vs Grid</h3>

Choose the right component:
- **Stack:** One-dimensional layout (single direction)
- **Grid:** Two-dimensional layout (rows and columns)

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance1" />}}
</div>
</div>

<a id="Spacing">
  <h2>Spacing</h2>
</a>

<h3>Best Practices</h3>

Use consistent spacing values throughout your application:
- `spacing=1` (8px) for closely related elements
- `spacing=2` (16px) for standard spacing
- `spacing=3` (24px) for distinct sections
- `spacing=4` (32px) for major separations

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance2" />}}
</div>
</div>

<h3>Direction</h3>

- `direction="column"` (default) for vertical stacking
- `direction="row"` for horizontal arrangements
- Use responsive values: `direction={{ xs: "column", md: "row" }}`

<h3>Dividers</h3>

- Use to separate distinct sections
- Use sparingly for best effect
- Match divider style with your design system

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance3" />}}
</div>
</div>

<a id="Examples">
  <h2>Examples</h2>
</a>

<h3>Form Layout</h3>

Organize form fields vertically with consistent spacing:

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance4" />}}
</div>
</div>

<h3>Button Groups</h3>

Use horizontal Stack for grouping related action buttons:

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance5" />}}
</div>
</div>
