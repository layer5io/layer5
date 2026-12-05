---
title: Toggle Button Code
component: toggle-button
description: The ToggleButton and ToggleButtonGroup are versatile components that can be used for a wide range of applications. Their intuitive design ensures users can make selections easily and confidently. Whether it's enabling a setting, selecting a mode, or choosing multiple options, these components are built to enhance user experience across different scenarios.
slug: code
url: /projects/sistent/components/toggle-button/code/
componentName: toggle-button
pageType: code
type: sistent
sistent:
  group: components
  component: toggle-button
  heading: "Toggle Button"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/toggle-button/
  demos: toggle-button
  baseline: true
---

<a id="Exclusive Selection">
  <h3>Exclusive Selection</h3>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-tb-exclusive"><label for="toggle-tb-exclusive">Show Code</label>

```jsx
<ToggleButtonGroup
  value="left"
  exclusive
>
  <ToggleButton value="left">Left</ToggleButton>
  <ToggleButton value="center">Center</ToggleButton>
  <ToggleButton value="right">Right</ToggleButton>
</ToggleButtonGroup>
```

</div>
</div>

<a id="Multiple Selection">
  <h3>Multiple Selection</h3>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-tb-multiple"><label for="toggle-tb-multiple">Show Code</label>

```jsx
<ToggleButtonGroup
  value={["bold", "italic"]}
>
  <ToggleButton value="bold">Toggle Button 1</ToggleButton>
  <ToggleButton value="italic">Toggle Button 1</ToggleButton>
  <ToggleButton value="underline">Toggle Button 1</ToggleButton>
</ToggleButtonGroup>
```

</div>
</div>

<a id="Sizes">
  <h3>ToggleButton Sizes</h3>
</a>
<p>Adjust the size of the <code>ToggleButton</code> using the <code>size</code> prop. Supported values include <code>small</code>, <code>medium</code>, and <code>large</code>.</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-tb-sizes"><label for="toggle-tb-sizes">Show Code</label>

```jsx
<ToggleButtonGroup value="option1" exclusive size="small">
  <ToggleButton value="option1">Small</ToggleButton>
  <ToggleButton value="option2">Small</ToggleButton>
</ToggleButtonGroup>
<ToggleButtonGroup value="option1" exclusive size="medium">
  <ToggleButton value="option1">Medium</ToggleButton>
  <ToggleButton value="option2">Medium</ToggleButton>
</ToggleButtonGroup>
<ToggleButtonGroup value="option1" exclusive size="large">
  <ToggleButton value="option1">Large</ToggleButton>
  <ToggleButton value="option2">Large</ToggleButton>
</ToggleButtonGroup>
```

</div>
</div>

<a id="Colors">
  <h3>ToggleButton Colors</h3>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-tb-colors"><label for="toggle-tb-colors">Show Code</label>

```jsx
<ToggleButtonGroup value="primary" exclusive color="primary">
  <ToggleButton value="primary">Primary</ToggleButton>
  <ToggleButton value="secondary">Secondary</ToggleButton>
</ToggleButtonGroup>
```

</div>
</div>

<a id="Vertical Buttons">
  <h3>Vertical Buttons</h3>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-tb-vertical"><label for="toggle-tb-vertical">Show Code</label>

```jsx
<ToggleButtonGroup
  orientation="vertical"
  value="option1"
  exclusive
>
  <ToggleButton value="option1">Vertical 1</ToggleButton>
  <ToggleButton value="option2">Vertical 2</ToggleButton>
  <ToggleButton value="option3">Vertical 3</ToggleButton>
</ToggleButtonGroup>
```

</div>
</div>
