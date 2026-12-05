---
name: "Toolbar"
title: Toolbar
component: toolbar
description: The Toolbar is a horizontal layout container used to organize and group actions or interactive elements. It helps streamline workflows and keeps related actions in one place, providing users with easy access to frequently used commands.
slug: toolbar
url: /projects/sistent/components/toolbar/
componentName: toolbar
pageType: overview
type: sistent
sistent:
  group: components
  component: toolbar
  name: "Toolbar"
  heading: "Toolbar"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/toolbar/
  demos: toolbar
  baseline: true
---

Toolbars are essential UI components that provide convenient access to actions and tools.
They can be placed at various locations within your interface and configured to suit different needs.

<a id="Usage">
  <h2>Usage</h2>
</a>
<p>
  Toolbars are commonly used in applications to provide quick access to frequently used functions.
  They can be customized with various controls including buttons, dropdowns, search fields, and more.<br />
  Some of the basic examples are shown below.
</p>

<h3>Standard Toolbar</h3>
<p>
  A standard toolbar with basic action buttons:
</p>
{{< sistent-demo name="InlineOverview1" />}}

<h3>Navigation Toolbar</h3>
<p>
  A toolbar for navigation controls:
</p>
{{< sistent-demo name="InlineOverview2" />}}

<h3>Toolbar with Dropdown</h3>
<p>
  A toolbar with actions and a dropdown menu:
</p>
{{< sistent-demo name="InlineOverview3" />}}

<h3>Search Toolbar</h3>
<p>
  A toolbar with a search field and settings button:
</p>
{{< sistent-demo name="InlineOverview4" />}}

<a id="Customization">
  <h2>Customization</h2>
</a>
<p>
  Toolbars can be customized in various ways to fit your application's needs:
</p>
<ul>
  <li><strong>Fixed Position:</strong> Add the <code>fixed</code> prop to create a toolbar that stays in place during scrolling.</li>
  <li><strong>Density:</strong> Use <code>variant="dense"</code> for a more compact toolbar with less vertical padding.</li>
  <li><strong>Custom Content:</strong> Combine buttons, text fields, dropdowns, and other controls to create custom toolbar layouts.</li>
  <li><strong>Styling:</strong> Apply custom styles to match your application's design system.</li>
</ul>

<p>
  When designing toolbars, consider the user's workflow and prioritize the most frequently used actions
  to improve efficiency and usability.
</p>
