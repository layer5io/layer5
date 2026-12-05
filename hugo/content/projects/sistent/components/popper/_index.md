---
name: "Popper"
title: Popper
component: popper
description: The Popper component provides a mechanism for positioning content dynamically relative to a reference element. It is commonly used for tooltips, dropdowns, and modals, enhancing the user experience by presenting contextual information without overcrowding the interface.
slug: popper
url: /projects/sistent/components/popper/
componentName: popper
pageType: overview
type: sistent
sistent:
  group: components
  component: popper
  name: "Popper"
  heading: "Popper"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/popper/
  demos: popper
  baseline: true
---

Poppers are critical for displaying information dynamically and can be used in various scenarios like tooltips, dropdowns, and menus. By anchoring the content to a reference element, Poppers provide users with relevant information as they interact with the interface.

<a id="Usage"><h2>Usage</h2></a>
<p>The Popper component should be used in cases where context-sensitive information is necessary. Here are common use cases:</p>
<ul>
  <li>Tooltips that provide additional information on hover.</li>
  <li>Dropdown menus for navigation or selections.</li>
  <li>Modals for confirmations or additional content.</li>
</ul>

<a id="Basic Example"><h3>Basic Example</h3></a>
<p>Below is a simple example of how to use the Popper component to display content relative to a button.</p>

{{< sistent-demo name="InlineOverview1" />}}

<p>The <code>anchorEl</code> prop specifies the element to which the Popper will be anchored. The <code>open</code> prop controls its visibility.</p>

<a id="Styling and Positioning"><h3>Styling and Positioning</h3></a>
<p>You can customize the positioning of the Popper using the <code>placement</code> prop to define where the Popper appears relative to the anchor element.</p>

{{< sistent-demo name="InlineOverview2" />}}

<p>The above example demonstrates a Popper positioned right the reference button, providing flexibility in its placement.</p>
