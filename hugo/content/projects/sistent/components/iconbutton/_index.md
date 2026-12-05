---
name: "Icon Button"
title: Icon Button
component: iconbutton
description: IconButton provides an interactive button component that displays only an icon, ideal for compact UIs where space is limited and actions are easily recognizable through iconography.
slug: iconbutton
url: /projects/sistent/components/iconbutton/
componentName: iconbutton
pageType: overview
type: sistent
sistent:
  group: components
  component: iconbutton
  name: "Icon Button"
  heading: "Iconbutton"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/iconbutton/
  demos: iconbutton
  baseline: true
---

IconButtons are compact components that combine button functionality with icon clarity, perfect for space-efficient interfaces and universally recognized actions.

<a id="Types">
  <h2>Types</h2>
</a>

IconButtons come in different visual styles to establish hierarchy and meet various interface needs.

<h3>Standard</h3>

Standard IconButtons provide a subtle interactive area around the icon with hover and focus states. They're ideal for secondary actions that don't need strong visual emphasis.

<div class="row image-container">
{{< sistent-demo name="InlineOverview1" />}}
</div>

<h3>With Background Color</h3>

IconButtons can be styled with background colors to create more prominent interactive elements while maintaining the compact icon-only interface.

<div class="row image-container">
{{< sistent-demo name="InlineOverview2" />}}
</div>

<a id="Sizes">
  <h2>Sizes</h2>
</a>

IconButtons support multiple sizes to accommodate different contexts and touch target requirements.

<h3>Small</h3>

Small IconButtons (32px) are ideal for dense interfaces and secondary actions where space is limited.

<div class="row image-container">
{{< sistent-demo name="InlineOverview3" />}}
</div>

<h3>Medium (Default)</h3>

Medium IconButtons (40px) provide the standard size, balancing compactness and accessibility.

<div class="row image-container">
{{< sistent-demo name="InlineOverview4" />}}
</div>

<h3>Large</h3>

Large IconButtons (48px) are ideal for primary actions and mobile interfaces where easy touch interaction is essential.

<div class="row image-container">
{{< sistent-demo name="InlineOverview5" />}}
</div>

<a id="Icon Integration">
  <h2>Icon Integration</h2>
</a>

IconButtons work seamlessly with various icon libraries and custom icons. They support React Icons, Material-UI icons, and custom SVG icons.

<h3>Using Sistent Icons</h3>

IconButtons work perfectly with Sistent's built-in icon library, maintaining design consistency across your application.

<div class="row image-container">
{{< sistent-demo name="InlineOverview6" />}}
</div>

<a id="Accessibility">
  <h2>Accessibility</h2>
</a>

IconButtons include built-in accessibility features but require proper implementation to ensure they're usable by all users.

<h3>Essential Properties</h3>

*   **aria-label:** Always provide descriptive labels for screen readers
*   **Keyboard navigation:** IconButtons are fully keyboard accessible by default
*   **Focus indicators:** Clear visual focus states for keyboard users
*   **Touch targets:** Minimum 44px touch targets for mobile accessibility

**Best Practice:** When using IconButtons, always include meaningful aria-labels or aria-labelledby attributes to describe the action to assistive technologies.
