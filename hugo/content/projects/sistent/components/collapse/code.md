---
title: Collapse Code
component: collapse
description: The Collapse component provides a smooth, animated way to show and hide content. Below are various examples demonstrating its capabilities and usage patterns.

slug: code
url: /projects/sistent/components/collapse/code/
componentName: collapse
pageType: code
type: sistent
sistent:
  group: components
  component: collapse
  heading: "Collapse"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/collapse/
  demos: collapse
  baseline: true
---

The Collapse component provides a smooth, animated way to show and hide content. Below are various examples demonstrating its capabilities and usage patterns.

<a id="Basic Collapse">
  <h2>Basic Collapse</h2>
</a>

A simple collapsible section that can be toggled with a button click.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-collapse-basic"><label for="toggle-collapse-basic">Show Code</label>

```jsx
<SistentThemeProvider>
  <Button onClick={() => setExpanded(!expanded)}>
    {expanded ? 'Collapse' : 'Expand'}
  </Button>
  <Collapse in={expanded}>
    <div>Content to be collapsed/expanded</div>
  </Collapse>
</SistentThemeProvider>
```

</div>
</div>

<a id="Default Expanded">
  <h2>Default Expanded</h2>
</a>

A collapsible section that starts expanded by default.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-collapse-default-expanded"><label for="toggle-collapse-default-expanded">Show Code</label>

```jsx
<SistentThemeProvider>
  <Button onClick={() => setExpanded(!expanded)}>
    {expanded ? 'Collapse' : 'Expand'}
  </Button>
  <Collapse in={expanded}>
    <div>Content that's expanded by default</div>
  </Collapse>
</SistentThemeProvider>
```

</div>
</div>

<a id="Unmount on Exit">
  <h2>Unmount on Exit</h2>
</a>

Unmounts the content when collapsed for better performance with large content.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-collapse-unmount-on-exit"><label for="toggle-collapse-unmount-on-exit">Show Code</label>

```jsx
<SistentThemeProvider>
  <Button onClick={() => setExpanded(!expanded)}>
    {expanded ? 'Collapse' : 'Expand'}
  </Button>
  <Collapse in={expanded} unmountOnExit>
    <div>Content that unmounts when collapsed</div>
  </Collapse>
</SistentThemeProvider>
```

</div>
</div>

<a id="Custom Transition">
  <h2>Custom Transition</h2>
</a>

Customize the transition duration and easing function.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-collapse-custom-transition"><label for="toggle-collapse-custom-transition">Show Code</label>

```jsx
<SistentThemeProvider>
  <Button onClick={() => setExpanded(!expanded)}>
    {expanded ? 'Fast Collapse' : 'Slow Expand'}
  </Button>
  <Collapse in={expanded} timeout={expanded ? 1000 : 300} easing={expanded ? 'cubic-bezier(0.4, 0, 0.2, 1)' : 'ease-out'}>
    <div>Custom transition content</div>
  </Collapse>
</SistentThemeProvider>
```

</div>
</div>
