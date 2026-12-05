---
title: Divider Guidance
component: divider
description: The Divider component renders a thin line that separates content within lists, layouts, and sections, providing a subtle way to reinforce visual hierarchy and improve scannability.
slug: guidance
url: /projects/sistent/components/divider/guidance/
componentName: divider
pageType: guidance
type: sistent
sistent:
  group: components
  component: divider
  heading: "Divider"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/divider/
  demos: divider
  baseline: true
---

<a id="Best-Practices">
  <h2>Best Practices</h2>
</a>

<h3>When to Use</h3>

Dividers work best when separating distinct groups of content in lists, menus, or sections. They help users scan and understand the structure of complex interfaces.

<div class="row image-container">
{{< sistent-demo name="InlineGuidance1" />}}
</div>

<h3>Use Sparingly</h3>

Avoid overusing dividers. Too many lines can create visual clutter. Consider using whitespace, different background colors, or typography to create separation instead.

<h3>Vertical Dividers for Toolbars</h3>

Use vertical dividers to separate groups of actions in toolbars or icon groups. The `flexItem` prop ensures proper height alignment.

<div class="row image-container">
{{< sistent-demo name="InlineGuidance2" />}}
</div>

<a id="Accessibility">
  <h2>Accessibility</h2>
</a>

By default, Divider renders as an `<hr>` element with an implicit ARIA role of `separator`. Screen readers will announce it as "Horizontal Splitter" (or vertical when using `orientation="vertical"`).

<h3>Decorative Dividers</h3>

If the divider is purely decorative, add `aria-hidden="true"` to prevent screen readers from announcing it.

<h3>Dividers with Content</h3>

When wrapping content like text or chips, set `component="div"` and `role="presentation"` to maintain proper semantics.

<a id="Common-Patterns">
  <h2>Common Patterns</h2>
</a>

<h3>List Separators</h3>

When using dividers in lists, set `component="li"` to ensure valid HTML structure.

<h3>Section Headers</h3>

Use dividers with text to create subtle section headers:

<div class="row image-container">
{{< sistent-demo name="InlineGuidance3" />}}
</div>

<h3>Responsive Behavior</h3>

Consider how dividers appear on different screen sizes. Vertical dividers in horizontal layouts may need to switch to horizontal dividers on smaller screens.

<a id="Dos-and-Donts">
  <h2>Do's and Don'ts</h2>
</a>

<h3>Do's</h3>

<ul><li>Use dividers to separate distinct groups of related content</li><li>Combine with appropriate spacing for better visual rhythm</li><li>Use <code>variant="middle"</code> or <code>variant="inset"</code> to reduce visual weight</li><li>Set proper ARIA attributes for accessibility</li></ul>

<h3>Don'ts</h3>

<ul>
  <li>Use dividers as the only method of creating separation</li>
  <li>Overuse dividers—they can create visual noise</li>
  <li>Rely on dividers to convey interactive functionality</li>
  <li>Use dividers for decorative purposes without hiding them from screen readers</li>
</ul>
