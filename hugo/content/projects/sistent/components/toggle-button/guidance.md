---
title: Toggle Button Guidance
component: toggle-button
description: The ToggleButton and ToggleButtonGroup are versatile components that can be used for a wide range of applications. Their intuitive design ensures users can make selections easily and confidently. Whether it's enabling a setting, selecting a mode, or choosing multiple options, these components are built to enhance user experience across different scenarios.
slug: guidance
url: /projects/sistent/components/toggle-button/guidance/
componentName: toggle-button
pageType: guidance
type: sistent
sistent:
  group: components
  component: toggle-button
  heading: "Toggle Button"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/toggle-button/
  demos: toggle-button
  baseline: true
---

<a id="Functionality">
  <h2>Functionality</h2>
</a>
<p>The <code>ToggleButton</code> and <code>ToggleButtonGroup</code> components provide an efficient way to handle user interactions for toggling states or selecting one or multiple options. Below are some common use cases.</p>

<h3>Exclusive Selection</h3>
<p>Use an exclusive <code>ToggleButtonGroup</code> when only one selection is allowed at a time. This is useful for scenarios like aligning text to the left, center, or right.</p>
{{< sistent-demo name="InlineGuidance1" />}}

<h3>Multiple Selection</h3>
<p>Enable multiple selections within a <code>ToggleButtonGroup</code> for cases where users need to toggle multiple options, such as enabling bold, italic, and underline text styling simultaneously.</p>
{{< sistent-demo name="InlineGuidance2" />}}

<h3>Sizes</h3>
<p>Adjust the size of the <code>ToggleButton</code> using the <code>size</code> prop. This property supports <code>small</code>, <code>medium</code>, and <code>large</code> values to suit various design requirements.</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance3" />}}
</div>
</div>

<h3>Colors</h3>
<p>Use the <code>color</code> prop to style the <code>ToggleButtonGroup</code> with pre-defined theme colors, such as <code>primary</code> or <code>secondary</code>. This ensures consistency across the application.</p>
{{< sistent-demo name="InlineGuidance4" />}}

<h3>Vertical Orientation</h3>
<p>The <code>orientation</code> prop allows you to arrange toggle buttons vertically instead of horizontally. This is ideal for menus or options requiring more vertical space.</p>
{{< sistent-demo name="InlineGuidance5" />}}
