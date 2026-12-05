---
title: Badge Guidance
component: badge
description: A badge is a small piece of information that is used to convey a specific message or status. It is often used to provide additional context or information about an item, such as a notification count, status indicator, or label.
slug: guidance
url: /projects/sistent/components/badge/guidance/
componentName: badge
pageType: guidance
type: sistent
sistent:
  group: components
  component: badge
  heading: "Badge"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/badge/
  demos: badge
  baseline: true
---

For proper application, badges should be used consistently throughout the user interface to maintain clarity and user understanding.

<a id="Function">
  <h2>Function</h2>
</a>

The function of badges determines how they should be used in different scenarios to provide users with additional context or information.

<h3>Notification Badge</h3>

Notification badges are commonly used to display counts of unread messages, alerts, or notifications. They typically appear as small circular indicators with numbers and are positioned at the top-right corner of icons, buttons, or user avatars.

<div class="row image-container">
{{< sistent-demo name="InlineGuidance1" />}}
</div>

<h3>Status Badge</h3>

Status badges indicate the current state of an item or user. They can show whether a user is online/offline, if a service is active/inactive, or if a process is pending/completed. Status badges often use color coding to convey meaning, such as green for "online" or red for "error."

<div class="row image-container">
{{< sistent-demo name="InlineGuidance2" />}}
</div>

<h3>Label Badge</h3>

Label badges categorize or tag elements in the interface. They might indicate features like "New," "Premium," or "Beta" to highlight special characteristics of an item. These badges are often rectangular and contain text rather than just a number or dot.

<div class="row image-container">
{{< sistent-demo name="InlineGuidance3" />}}
</div>

<a id="Color Usage">
  <h2>Color Usage</h2>
</a>

Colors play a crucial role in communicating the meaning and importance of badges. Using consistent color patterns helps users quickly understand the information being presented.

<h3>Primary Color</h3>
Primary color badges are typically used for standard notifications or counts that don't have a specific urgency level.

<div class="row image-container">
{{< sistent-demo name="InlineGuidance4" />}}
</div>

<h3>Secondary Color</h3>
Secondary color badges can be used to differentiate between different types of notifications or to create visual hierarchy.

<div class="row image-container">
{{< sistent-demo name="InlineGuidance5" />}}
</div>

<h3>Error Color</h3>
Error color badges (typically red) indicate important notifications that require immediate attention or critical status information.

<div class="row image-container">
{{< sistent-demo name="InlineGuidance6" />}}
</div>

<h3>Warning Color</h3>
Warning color badges (typically yellow/orange) indicate notifications or status that requires attention but isn't critical.

<div class="row image-container">
{{< sistent-demo name="InlineGuidance7" />}}
</div>

<h3>Success Color</h3>
Success color badges (typically green) indicate positive status or completed actions.

<div class="row image-container">
{{< sistent-demo name="InlineGuidance8" />}}
</div>

<a id="Best Practices">
  <h2>Best Practices</h2>
</a>

When using badges in your interface, consider these guidelines to ensure they're effective and user-friendly:

<ul>
  <li>
    <strong>Keep it Simple:</strong> Badges should be concise and only display essential information. For notification counts, consider using "99+" for large numbers to save space.
  </li>
  <li>
    <strong>Consistent Positioning:</strong> Place badges in consistent locations relative to their parent elements to create a predictable pattern for users.
  </li>
  <li>
    <strong>Use Color Meaningfully:</strong> Choose badge colors purposefully to convey information about priority or status.
  </li>
  <li>
    <strong>Ensure Visibility:</strong> Make sure badges have sufficient contrast against their background to be easily visible.
  </li>
  <li>
    <strong>Avoid Overuse:</strong> Too many badges can create visual noise. Use them sparingly for important information only.
  </li>
</ul>
