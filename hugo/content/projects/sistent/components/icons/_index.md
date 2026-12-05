---
name: "Icons"
title: Icons
component: icons
description: "Sistent provides a comprehensive collection of icons that can be used across your projects. These icons are designed to be consistent with the overall design language of the Sistent design system, ensuring a cohesive user experience. 

The icons are available as React components and can be easily imported and used in your application. They are also customizable in terms of size, color, and other properties."
slug: icons
url: /projects/sistent/components/icons/
componentName: icons
pageType: overview
type: sistent
sistent:
  group: components
  component: icons
  name: "Icons"
  heading: "Icons"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/icons/
  demos: icons
  baseline: true
---

<div class="showcase">
<div class="items">
{{< sistent-demo name="SampleIconsDemo" />}}
</div>
</div>

<a id="Identity">
  <h2>Usage</h2>
</a>

<div class="showcase">

```jsx
import { 
  SistentThemeProvider,
  KubernetesIcon,
  DesignIcon,
} from "@sistent/sistent";
```

```jsx
<SistentThemeProvider>
  <KubernetesIcon fill="#fff" />
  <DesignIcon fill="#fff" />
</SistentThemeProvider>
```

</div>

<a id="Sistent-Icons">
  <h2>Search Icons</h2>
</a>

Browse through the icons below to find the one you need. The search field supports synonyms—for example, try searching for "Kubernetes" or "Design".

{{< sistent-demo name="AllIconsDemo" />}}
