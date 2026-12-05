---
name: "Box"
title: Box
component: box
description: The Box component is a versatile, theme-aware container in Sistent, ideal for styling and layout customization. It supports the sx prop for easy, responsive styling and can render as any HTML element.
slug: box
url: /projects/sistent/components/box/
componentName: box
pageType: overview
type: sistent
sistent:
  group: components
  component: box
  name: "Box"
  heading: "Box"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/box/
  demos: box
  baseline: true
---

The `Box` component is a flexible and foundational container in Sistent, designed to structure and style content. It provides quick access to the theme and CSS utilities, allowing for easy customization and resilient design. Using the sx prop, developers can apply CSS styles directly with theme-aware properties, making Box ideal for layouts, spacing, and other UI adjustments. It can render as any HTML element using the component prop, offering high versatility in both structure and styling.

<a id="Usage">
  <h2>Usage</h2>
</a>

The Box component differs from other containers available in Sistent in that its usage is intended to be multipurpose and open-ended, just like a `div`. Components like Container, Stack and Paper, by contrast, feature usage-specific props that make them ideal for certain use cases: Container for main layout orientation, Stack for one-dimensional layouts, and Paper for elevated surfaces.

<h3>Box component</h3>

The Box component renders as a `div` by default, but you can swap in any other valid HTML tag or React component using the component prop. The demo below replaces the `div` with a `section` element:

<div class="row image-container">
{{< sistent-demo name="InlineOverview1" />}}
</div>

<a id="Customization">
  <h2>Customization</h2>
</a>

The Box component can be styled flexibly with Sistent `sx` prop and custom themes. The sx prop allows quick application of CSS styles that are theme-aware, enabling responsive and consistent design.

<h3>Using the sx Prop</h3>

The sx prop supports a wide range of style properties, including colors, spacing, and responsive adjustments. It directly accesses theme values, allowing you to apply theme-based styles to a Box with minimal code.

<div class="row image-container">
{{< sistent-demo name="InlineOverview2" />}}
</div>
