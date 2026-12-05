---
title: Icons Code
component: icons
description: Icons are visual symbols used to represent ideas, objects, or actions.
slug: code
url: /projects/sistent/components/icons/code/
componentName: icons
pageType: code
type: sistent
sistent:
  group: components
  component: icons
  heading: "Icons"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/icons/
  demos: icons
  baseline: true
---

<a id="Default Icon">
  <h2>Default Icon</h2>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-icon"><label for="toggle-basic-icon">Show Code</label>

```jsx
<KubernetesIcon />
```

</div>
</div>

<a id="Custom Size">
  <h2>Custom Size</h2>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-sized-icon"><label for="toggle-sized-icon">Show Code</label>

```jsx
<DesignIcon width={40} height={40} />
```

</div>
</div>
