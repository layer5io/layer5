---
title: NavigationNavbar Guidance
component: navigation-navbar
description: The NavigationNavbar component is a structured, responsive vertical menu system ideal for application sidebars, supporting a single level of nesting and integrated declarative permission gating.
slug: guidance
url: /projects/sistent/components/navigation-navbar/guidance/
componentName: navigation-navbar
pageType: guidance
type: sistent
sistent:
  group: components
  component: navigation-navbar
  heading: "Navigation Navbar"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/navigation-navbar/
  demos: navigation-navbar
---

<a id="Anatomy">
  <h2>Anatomy</h2>
</a>

The `NavigationNavbar` consists of an outer menu wrapper and a list of internal list items powered by Sistent's `MenuItem` and `ListItemText` components.

1. **Menu Wrapper**: Contains the dense menu list and handles the internal logic for accordion expansion states.
2. **Parent Items**: Top-level navigation items that can either trigger a direct navigation action or expand to reveal children.
3. **Child Items**: Nested navigation elements rendered within a collapsible container directly beneath their parent.
4. **Icons**: Optional leading graphics for quick visual recognition.
5. **Expand/Collapse Toggles**: Automatically appended to parent items that contain children.

<a id="When-to-Use-NavigationNavbar">
  <h2>When to Use NavigationNavbar</h2>
</a>

* **Application Sidebars**: Ideal for the primary global navigation interface in web applications (like Meshery or Kanvas).
* **Settings Panels**: Useful for categorized, multi-section configuration menus.
* **Responsive Layouts**: Designed to adapt easily inside temporary drawers on mobile devices or permanent drawers on desktop.

<a id="Best-Practices">
  <h2>Best Practices</h2>
</a>

<ul>
<li>
<p><b>Single-Level Nesting:</b>The component strictly supports one level of nesting (Parent → Child). Avoid attempting to pass deeply nested arrays into child items, as they will be ignored by the rendering logic.</p>
</li>
<li>
<p><b>Active Route Highlighting:</b><code>NavigationNavbar</code> does not natively perform route matching or automatically inject<code>selected</code>styling into active items. You must handle your application's routing logic externally and pass appropriately styled<code>ReactNode</code>s into the<code>title</code>or<code>icon</code>properties to achieve active highlighting.</p>
</li>
<li>
<p><b>Exclusive Expansion:</b>The component internally manages its accordion state to ensure only one nested section is open at a time. This prevents vertical bloat in constrained sidebar environments.</p>
</li>
<li>
<p><b>Desktop vs Mobile:</b>Use the<code>showOnWeb</code>property to construct hybrid navigation trees. Setting<code>showOnWeb</code>to false hides the item on desktop breakpoints, allowing you to inject mobile-only links (like "Profile" or "Settings") directly into the navigation tree.</p>
</li>
<li>
<p><b>Declarative Permissions:</b>Utilize<code>permissionKey</code>rather than manual boolean logic. When a user lacks authorization, the component correctly locks the parent item from expanding and renders it completely inert, providing standard shield tooltips without requiring custom<code>onClick</code>interventions.</p>
</li>
</ul>
