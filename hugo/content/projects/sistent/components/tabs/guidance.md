---
title: Tabs Guidance
component: tabs
description: This guide shows you how to use different variations of the Tabs component effectively in your applications. Each variation serves specific use cases and design requirements.
slug: guidance
url: /projects/sistent/components/tabs/guidance/
componentName: tabs
pageType: guidance
type: sistent
sistent:
  group: components
  component: tabs
  heading: "Tabs"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/tabs/
  demos: tabs
  baseline: true
---

<a id="Standard Tabs">
  <h2>Standard Tabs</h2>
</a>
<p>
  The default tab layout with horizontal arrangement. Best for general navigation
  between related content sections when you have 3-7 tabs that fit comfortably
  in the available width.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance1" />}}
</div>
</div>

<a id="Scrollable Tabs">
  <h2>Scrollable Tabs</h2>
</a>
<p>
  When you have many tabs that don't fit in the available width, scrollable tabs
  provide navigation arrows. This prevents text truncation and maintains readability.
  Best for dashboards with multiple sections or detailed navigation.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance2" />}}
</div>
</div>

<a id="Full Width Tabs">
  <h2>Full Width Tabs</h2>
</a>
<p>
  Tabs expand to fill the entire width of their container, distributing space
  evenly. Perfect for layouts where you want tabs to span the full width,
  typically with 2-4 tabs for optimal appearance.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance3" />}}
</div>
</div>

<a id="Vertical Tabs">
  <h2>Vertical Tabs</h2>
</a>
<p>
  Vertical orientation is ideal for sidebar navigation or when horizontal space
  is limited. Common in admin panels, settings pages, and detailed configuration
  interfaces where you need more vertical space for content.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance4" />}}
</div>
</div>

<a id="Icon Tabs">
  <h2>Icon Tabs</h2>
</a>
<p>
  Enhance usability with icons that provide visual context. Icons can be used
  alone for compact layouts or combined with labels for better accessibility.
  Perfect for mobile interfaces or when space is at a premium.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance5" />}}
</div>
</div>

<a id="Disabled Tabs">
  <h2>Disabled Tabs</h2>
</a>
<p>
  Some tabs can be disabled to indicate unavailable functionality or content
  that requires certain conditions to be met. Useful for progressive disclosure
  or when features depend on user permissions or subscription levels.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance6" />}}
</div>
</div>

<a id="Colored Tabs">
  <h2>Colored Tabs</h2>
</a>
<p>
  Customize the indicator and text colors to match your design system. Use different
  color combinations to create visual hierarchy or match your brand colors.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance7" />}}
</div>
</div>

<a id="Controlled Tabs">
  <h2>Controlled Tabs</h2>
</a>
<p>
  Programmatically control which tab is active using external buttons or logic.
  Useful for wizards, multi-step forms, or when you need to control navigation
  flow based on user actions or validation.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance8" />}}
</div>
</div>

<a id="Wrapped Labels Tabs">
  <h2>Wrapped Labels Tabs</h2>
</a>
<p>
  Tabs with longer labels that can wrap to multiple lines when needed. Useful when
  you have descriptive tab names that don't fit in a single line, while maintaining
  readability and accessibility.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance9" />}}
</div>
</div>

<a id="Best Practices">
  <h2>Best Practices</h2>
</a>

<h3>When to Use Each Variation</h3>
<ul>
  <li><p><b>Standard Tabs:</b> Use for 3-7 tabs in desktop layouts with sufficient horizontal space</p></li>
  <li><p><b>Scrollable Tabs:</b> Use when you have 5+ tabs or limited horizontal space</p></li>
  <li><p><b>Full Width Tabs:</b> Use for 2-4 important tabs in wide containers</p></li>
  <li><p><b>Vertical Tabs:</b> Use for sidebar navigation, admin panels, or settings pages</p></li>
  <li><p><b>Icon Tabs:</b> Use for mobile interfaces or when space is limited</p></li>
  <li><p><b>Disabled Tabs:</b> Use to show unavailable features or progressive disclosure</p></li>
  <li><p><b>Colored Tabs:</b> Use to match brand colors or create visual hierarchy</p></li>
  <li><p><b>Controlled Tabs:</b> Use for wizards, multi-step forms, or programmatic navigation</p></li>
  <li><p><b>Wrapped Labels Tabs:</b> Use when tab labels are longer and need multiple lines</p></li>
</ul>

<h3>Content Organization</h3>
<ul>
  <li><p>Keep tab labels concise and descriptive (1-2 words when possible)</p></li>
  <li><p>Use consistent naming conventions across tabs</p></li>
  <li><p>Organize tabs in logical order of importance or user workflow</p></li>
  <li><p>Group related functionality within the same tab</p></li>
</ul>

<h3>Accessibility Guidelines</h3>
<ul>
  <li><p>Ensure sufficient color contrast between active and inactive tabs</p></li>
  <li><p>Use descriptive labels that work well with screen readers</p></li>
  <li><p>Support keyboard navigation with arrow keys and tab key</p></li>
  <li><p>Provide clear focus indicators for keyboard users</p></li>
</ul>

<h3>Design Considerations</h3>
<ul>
  <li><p>Maintain visual hierarchy with clear active/inactive states</p></li>
  <li><p>Use consistent spacing and alignment across all tabs</p></li>
  <li><p>Consider mobile responsiveness when choosing tab variants</p></li>
  <li><p>Test with real content to ensure tabs work with varying label lengths</p></li>
</ul>
