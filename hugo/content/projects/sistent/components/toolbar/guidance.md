---
title: Toolbar Guidance
component: toolbar
description: A toolbar is a container for a set of controls or actions related to the current context or page. It helps users quickly access common functions or navigate within an application.
slug: guidance
url: /projects/sistent/components/toolbar/guidance/
componentName: toolbar
pageType: guidance
type: sistent
sistent:
  group: components
  component: toolbar
  heading: "Toolbar"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/toolbar/
  demos: toolbar
  baseline: true
---

For effective implementation, toolbars should be used consistently throughout the interface to provide users with predictable access to important actions.

<a id="Function">
  <h2>Function</h2>
</a>
<p>
  The function of toolbars determines how they should be used in different scenarios to provide users with quick access to actions and tools.
</p>

<h3>Navigation Toolbar</h3>
<p>
  Navigation toolbars provide controls for moving between pages or sections of an application. They typically include back, forward, and home buttons.
</p>
{{< sistent-demo name="InlineGuidance1" />}}

<h3>Action Toolbar</h3>
<p>
  Action toolbars contain buttons for performing operations on selected content or the current view. They often include functions like create, edit, delete, or share.
</p>
{{< sistent-demo name="InlineGuidance2" />}}

<h3>Search Toolbar</h3>
<p>
  Search toolbars provide interfaces for finding content within an application. They typically include search fields and filtering options.
</p>
{{< sistent-demo name="InlineGuidance3" />}}

<a id="Types">
  <h2>Types of Toolbars</h2>
</a>

<h3>Fixed Toolbar</h3>
<p>
  Fixed toolbars remain visible at the top or side of the screen while scrolling, providing persistent access to common actions.
</p>
{{< sistent-demo name="InlineGuidance4" />}}

<h3>Contextual Toolbar</h3>
<p>
  Contextual toolbars appear based on user selection or context, showing actions specific to the current content or state.
</p>
{{< sistent-demo name="InlineGuidance5" />}}

<a id="Positioning">
  <h2>Positioning</h2>
</a>
<p>
  The positioning of toolbars affects usability and accessibility. Different positions work better for different types of applications and user behaviors.
</p>

<h3>Top Toolbar</h3>
<p>
  Top toolbars are the most common placement and are easily discovered by users. They're ideal for primary navigation and actions.
</p>
{{< sistent-demo name="InlineGuidance6" />}}

<h3>Bottom Toolbar</h3>
<p>
  Bottom toolbars are more accessible for mobile users as they're easier to reach with thumbs. They're good for common actions in mobile interfaces.
</p>
{{< sistent-demo name="InlineGuidance7" />}}

<a id="Best Practices">
  <h2>Best Practices</h2>
</a>
<p>
  When implementing toolbars in your interface, consider these guidelines to ensure they're effective and user-friendly:
</p>

*   **Prioritize Actions:** Include only the most important and frequently used actions in your toolbar to avoid overwhelming users.
*   **Group Related Actions:** Organize buttons logically, keeping related actions together to improve discoverability.
*   **Use Icons With Labels:** When space permits, include both icons and text labels to improve clarity and accessibility.
*   **Maintain Consistency:** Use consistent positioning and styling for toolbars across your application to build user familiarity.
