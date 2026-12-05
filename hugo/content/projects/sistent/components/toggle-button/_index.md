---
name: "Toggle Button"
title: Toggle Button
component: toggle-button
description: The ToggleButton and ToggleButtonGroup are versatile components that can be used for a wide range of applications. Their intuitive design ensures users can make selections easily and confidently. Whether it's enabling a setting, selecting a mode, or choosing multiple options, these components are built to enhance user experience across different scenarios.
slug: toggle-button
url: /projects/sistent/components/toggle-button/
componentName: toggle-button
pageType: overview
type: sistent
sistent:
  group: components
  component: toggle-button
  name: "Toggle Button"
  heading: "Toggle Button"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/toggle-button/
  demos: toggle-button
  baseline: true
---

<a id="Basic Usage">
  <h2>Basic Usage</h2>
</a>
<p>
  Basic toggle buttons allow users to make multiple selections easily,
  with each button’s state reflecting whether it is selected. For
  example, in text formatting, users can choose "Bold," "Italic," or
  "Underline" simultaneously to customize their text. The selected
  states are stored in an array, making it simple to manage and apply
  changes dynamically. This ensures seamless functionality and a
  polished user experience.
</p>
{{< sistent-demo name="InlineOverview1" />}}

<a id="Exclusive Selection">
  <h2>Exclusive Selection</h2>
</a>
<p>
With exclusive selection, only one option can be selected at a time.
  This is useful in scenarios where mutually exclusive choices are
  required, such as selecting a single alignment for text (e.g.,
  "Left," "Center," or "Right"). The <code>exclusive</code> prop ensures that
  toggling one button automatically deselects the others, maintaining
  clarity and consistency in user inputs.
</p>
{{< sistent-demo name="InlineOverview2" />}}

<a id="Vertical Toggle">
  <h2>Vertical Toggle</h2>
</a>
<p>
  Toggle buttons can be stacked vertically by setting the orientation
  prop to "vertical." This layout is ideal for menus, settings panels,
  or options where vertical alignment improves readability and ease of
  access. Vertical toggle groups are particularly helpful on smaller
  screens or mobile devices, ensuring options remain accessible without
  compromising on space.
</p>
{{< sistent-demo name="InlineOverview3" />}}

<a id="Sizes">
  <h2>Sizes</h2>
</a>
<p>
  The ToggleButtonGroup component supports different sizes to match
  the design requirements of your application. Available sizes include
  "small," "medium" (default), and "large." By adjusting the size,
  you can ensure that buttons are appropriately scaled for their
  context, whether it's a compact toolbar or a full-screen settings
  menu.
</p>
{{< sistent-demo name="InlineOverview4" />}}

<a id="Disabled">
  <h2>Disabled</h2>
</a>
<p>
All toggle buttons within a group can be disabled by setting the
  <code>disabled</code> prop on the <code>ToggleButtonGroup</code> component. This is
  useful in scenarios where selections should be temporarily or
  permanently unavailable to users, such as when certain features are
  restricted or conditions are not met for using them.
</p>
{{< sistent-demo name="InlineOverview5" />}}

<a id="Color">
  <h2>Color</h2>
</a>
<p>
Toggle buttons can be styled with different colors using the <code>color</code>
  prop. Available options include "primary" and "secondary," among
  others, depending on your theme configuration. This customization
  helps to visually differentiate buttons, emphasizing their purpose
  and improving user interaction.
</p>
{{< sistent-demo name="InlineOverview6" />}}
