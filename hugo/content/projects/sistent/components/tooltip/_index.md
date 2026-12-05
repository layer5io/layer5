---
name: "Tooltip"
title: Tooltip
component: tooltip
description: The Tooltip component displays informative text when users hover over, focus on, or tap an element. Tooltips are designed to enhance accessibility and user understanding of interface elements.
slug: tooltip
url: /projects/sistent/components/tooltip/
componentName: tooltip
pageType: overview
type: sistent
sistent:
  group: components
  component: tooltip
  name: "Tooltip"
  heading: "Tooltip"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/tooltip/
  demos: tooltip
  baseline: true
---

<a id="Basic Tooltip">
  <h2>Basic Tooltip</h2>
</a>
<p>
  A simple tooltip that displays helpful information when hovering over an icon button.
</p>

{{< sistent-demo name="InlineOverview1" />}}

<h3>Custom Position</h3>
<p>
  Tooltips support different placements, allowing flexibility depending on your layout requirements.
</p>

{{< sistent-demo name="InlineOverview2" />}}

<h3>Disabled Elements</h3>
<p>By default disabled elements like button do not trigger user interactions so a <code>Tooltip</code> will not activate on normal events like hover. To accommodate disabled elements, add a simple wrapper element, such as a <code>span</code>.</p>

{{< sistent-demo name="InlineOverview3" />}}

<a id="Distance from anchor">
  <h2>Distance from anchor</h2>
</a>
<p>
  To adjust the distance between the tooltip and its anchor, you can use the slotProps prop to modify the offset of the popper.
</p>

{{< sistent-demo name="InlineOverview4" />}}

<a id="Variable width">
  <h2>Variable width</h2>
</a>
<p>
  The variant prop in Tooltip allows you to control the tooltips size with predefined styles (standard or small). This makes it easier to adjust the tooltip to fit various UI requirements quickly and consistently.
</p>

{{< sistent-demo name="InlineOverview5" />}}

<a id="Follow cursor">
  <h2>Follow Cursor</h2>
</a>
<p>
  Tooltips can be configured to follow the cursor, making it easier to read the content.
</p>

{{< sistent-demo name="InlineOverview6" />}}

<a id="Showing and hiding">
  <h2>Showing and Hiding</h2>
</a>
<p>The Tooltip is normally shown immediately when the user's mouse hovers over the element, and hides immediately when the user's mouse leaves. A delay in showing or hiding the tooltip can be added through the <code>enterDelay</code> and <code>leaveDelay</code> props.</p>

{{< sistent-demo name="InlineOverview7" />}}
