---
name: "Button Group"
title: Button Group
component: button-group
description: The ButtonGroup component can be used to group related buttons together. It is a container for multiple buttons that can be used to group buttons together and apply styles to them. This component is useful when you have a group of buttons that need to be styled in a similar way.
slug: button-group
url: /projects/sistent/components/button-group/
componentName: button-group
pageType: overview
type: sistent
sistent:
  group: components
  component: button-group
  name: "Button Group"
  heading: "Button Group"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/button-group/
  demos: button-group
  baseline: true
---

The ButtonGroup component is a container for multiple buttons that can be used to group buttons together and apply styles to them. This component is useful when you have a group of buttons that need to be styled in a similar way. The ButtonGroup component can be used to group related buttons together.

<a id="Basic Usage">
  <h2>Basic Usage</h2>
</a>

The buttons can be grouped by wrapping them with the ButtonGroup component. They need to be immediate children.

<div class="row image-container">
{{< sistent-demo name="InlineOverview1" />}}
</div>

<a id="Button variants">
  <h2>Button variants</h2>
</a>

The ButtonGroup component supports the following variants: contained (default), outlined, and text.

<div class="row image-container">
{{< sistent-demo name="InlineOverview2" />}}
</div>

<a id="Vertical Group">
  <h2>Vertical Group</h2>
</a>

The ButtonGroup component can be used to create a vertical group of buttons by setting the vertical prop to true.

<div class="row image-container">
{{< sistent-demo name="InlineOverview3" />}}
</div>

<a id="Disabled elevation">
  <h2>Disabled elevation</h2>
</a>

You can remove the elevation with the `disableElevation` prop.

<div class="row image-container">
{{< sistent-demo name="InlineOverview4" />}}
</div>

<a id="Sizes">
  <h2>Sizes</h2>
</a>

The ButtonGroup component supports the following sizes: small, medium (default), and large.

<div class="row image-container">
{{< sistent-demo name="InlineOverview5" />}}
</div>

<a id="Full width">
  <h2>Full width</h2>
</a>

You can make the ButtonGroup full width with the `fullWidth` prop.

<div class="row image-container">
{{< sistent-demo name="InlineOverview6" />}}
</div>
