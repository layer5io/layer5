---
name: "Tabs"
title: Tabs
component: tabs
description: Tabs organize content across different screens, data sets, and other interactions. They allow users to navigate between different views within the same context, making it easy to explore and switch between related content sections.
slug: tabs
url: /projects/sistent/components/tabs/
componentName: tabs
pageType: overview
type: sistent
sistent:
  group: components
  component: tabs
  name: "Tabs"
  heading: "Tabs"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/tabs/
  demos: tabs
  baseline: true
---

<p>
  The <code>Tabs</code> component provides an intuitive way to organize and
  navigate between related content sections. It supports various configurations
  and is essential for creating organized user interfaces.
</p>

<a id="Simple Example">
  <h2>Simple Example</h2>
</a>

<p>
  Here's a basic example showing how tabs work with content panels:
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineOverview1" />}}
</div>
</div>

<a id="Variations">
  <h2>Variations</h2>
</a>

<p>You can customize the Tabs as per your requirements by passing various props to the component</p>

<h3>By Variant</h3>
<ul>
  <li><p><b>Standard:</b> Default horizontal tabs with fixed positioning</p></li>
  <li><p><b>Scrollable:</b> Tabs that can scroll horizontally when overflowing</p></li>
  <li><p><b>Full Width:</b> Tabs that expand to fill the entire container width</p></li>
</ul>

<h3>By Orientation</h3>
<ul>
  <li><p><b>Horizontal:</b> Standard left-to-right tab layout</p></li>
  <li><p><b>Vertical:</b> Top-to-bottom tab layout, perfect for sidebars</p></li>
</ul>

<h3>By Content</h3>
<ul>
  <li><p><b>Text Only:</b> Tabs with only text labels</p></li>
  <li><p><b>Icon Only:</b> Tabs with only icons</p></li>
  <li><p><b>Icon + Text:</b> Tabs with both icons and text labels</p></li>
  <li><p><b>With Badges:</b> Tabs that can display notification badges</p></li>
</ul>

<h3>By State</h3>
<ul>
  <li><p><b>Enabled:</b> Interactive tabs that users can click</p></li>
  <li><p><b>Disabled:</b> Non-interactive tabs that are grayed out</p></li>
  <li><p><b>Active:</b> The currently selected tab</p></li>
  <li><p><b>Inactive:</b> Non-selected tabs available for interaction</p></li>
</ul>

<h3>By Customization</h3>
<ul>
  <li><p><b>Colored Tabs:</b> Custom indicator and text colors to match design system</p></li>
  <li><p><b>Controlled Tabs:</b> Programmatically controlled tab selection</p></li>
  <li><p><b>Wrapped Labels:</b> Tabs with longer labels that can wrap to multiple lines</p></li>
</ul>
