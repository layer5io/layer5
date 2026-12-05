---
name: "Paper"
title: Paper
component: paper
description: The Paper component provides an elevated surface for displaying content. It mimics the behavior of real-world surfaces with shadow effects, supporting Material Design's elevation system.
slug: paper
url: /projects/sistent/components/paper/
componentName: paper
pageType: overview
type: sistent
sistent:
  group: components
  component: paper
  name: "Paper"
  heading: "Paper"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/paper/
  demos: paper
  baseline: true
---

The Paper component is useful for designs that require elevated surfaces, such as cards or modals, and offers multiple configuration options like elevation, variants, and corner styles.

<a id="Types">
  <h2>Types</h2>
</a>

Paper can be configured with different <code>elevation</code> levels to establish a visual hierarchy, and it also supports a flat, outlined variant.

<h3>Elevation</h3>

The elevation prop determines the shadow depth, with values ranging from 0 (no shadow) to 24 (maximum shadow).

{{< sistent-demo name="InlineOverview1" />}}

<h3>Outlined</h3>

For designs requiring minimal shadows, the <code>outlined</code> variant can be used instead of the default elevated one.

{{< sistent-demo name="InlineOverview2" />}}

<a id="Corners">
  <h2>Corners</h2>
</a>

The Paper component has rounded corners by default, but you can use the <code>square</code> prop to remove rounding.

{{< sistent-demo name="InlineOverview3" />}}
