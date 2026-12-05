---
title: Circular Progress Code
component: circularprogress
description: Circular progress indicators provide visual feedback about ongoing processes, helping users understand that their request is being processed. They can show either determinate progress (specific completion percentage) or indeterminate progress (unknown duration).
slug: code
url: /projects/sistent/components/circularprogress/code/
componentName: circularprogress
pageType: code
type: sistent
sistent:
  group: components
  component: circularprogress
  heading: "Circularprogress"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/circularprogress/
  demos: circularprogress
  baseline: true
---

The `CircularProgress` component is essential for communicating system status to users. It provides immediate feedback during loading states, file uploads, data processing, and other time-consuming operations.

<a id="Basic Example">
  <h2>Basic Circular Progress</h2>
</a>

A simple indeterminate circular progress indicator that shows continuous loading. This is the default behavior when no variant or value props are provided.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-circular-progress-basic"><label for="toggle-circular-progress-basic">Show Code</label>

```jsx
<CircularProgress />
```

</div>
</div>

<a id="Determinate Progress">
  <h2>Determinate Progress</h2>
</a>

The determinate variant shows specific progress completion using the value prop (0-100). This variant is perfect for file uploads, downloads, or any process with measurable progress.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-circular-progress-determinate"><label for="toggle-circular-progress-determinate">Show Code</label>

```jsx
<CircularProgress variant="determinate" value={75} />
```

</div>
</div>

<a id="Different Sizes">
  <h2>Size Variations</h2>
</a>

Circular progress indicators can be scaled to different sizes using the size prop. This flexibility allows them to fit various layout requirements, from small inline indicators to prominent loading states.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-circular-progress-sizes"><label for="toggle-circular-progress-sizes">Show Code</label>

```jsx
<CircularProgress size={24} variant="determinate" value={75} />
<CircularProgress size={40} variant="determinate" value={75} />
<CircularProgress size={56} variant="determinate" value={75} />
```

</div>
</div>

<a id="Thickness Variations">
  <h2>Thickness Variations</h2>
</a>

The thickness prop controls the width of the progress arc, allowing you to create subtle or bold visual emphasis depending on your design requirements. Thicker lines provide more visual weight and prominence.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-circular-progress-thickness"><label for="toggle-circular-progress-thickness">Show Code</label>

```jsx
<CircularProgress thickness={2} variant="determinate" value={85} />
<CircularProgress thickness={4} variant="determinate" value={85} />
<CircularProgress thickness={6} variant="determinate" value={85} />
```

</div>
</div>

<a id="Color Options">
  <h2>Color Options</h2>
</a>

Circular progress indicators support various color themes to match your application's design system. Colors can convey different meanings or states, such as success, warning, or error conditions.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-circular-progress-colors"><label for="toggle-circular-progress-colors">Show Code</label>

```jsx
<CircularProgress color="primary" />
<CircularProgress color="secondary" />
<CircularProgress color="success" />
```

</div>
</div>
