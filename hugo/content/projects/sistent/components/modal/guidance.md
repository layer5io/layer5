---
title: Modal Guidance
component: modal
description: This guide provides comprehensive information on when and how to use different types of modals effectively in your applications
slug: guidance
url: /projects/sistent/components/modal/guidance/
componentName: modal
pageType: guidance
type: sistent
sistent:
  group: components
  component: modal
  heading: "Modal"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/modal/
  demos: modal
  baseline: true
---

<a id="basic-modal">
  <h2>Basic Modal</h2>
</a>

Use for simple information display or read-only content. Keep content concise and provide clear dismiss options.

{{< sistent-demo name="BasicModalGuidance" />}}

<a id="confirmation-modal">
  <h2>Confirmation Modal</h2>
</a>

Essential for destructive actions. Always use warning icons, specific button labels, and clearly explain consequences.

{{< sistent-demo name="ConfirmationModalGuidance" />}}

<a id="action-modal">
  <h2>Action Modal</h2>
</a>

Perfect for task completion with forms. Use contextual icons and provide clear primary/secondary actions.

{{< sistent-demo name="ActionModalGuidance" />}}

<a id="informational-modal">
  <h2>Informational Modal</h2>
</a>

Use for help content and contextual information. Structure content clearly and keep it scannable.

{{< sistent-demo name="InformationalModalGuidance" />}}

<a id="warning-modal">
  <h2>Warning Modal</h2>
</a>

Alert users to potential issues before proceeding. Use warning colors and provide helpful context.

{{< sistent-demo name="WarningModalGuidance" />}}

<a id="success-modal">
  <h2>Success Modal</h2>
</a>

Celebrate user achievements and provide positive feedback. Include relevant metrics when helpful.

{{< sistent-demo name="SuccessModalGuidance" />}}

<a id="error-modal">
  <h2>Error Modal</h2>
</a>

Communicate failures clearly with friendly language. Provide specific solutions and avoid technical jargon.

{{< sistent-demo name="ErrorModalGuidance" />}}

<a id="nested-modal">
  <h2>Nested Modal</h2>
</a>

Use sparingly for multi-step workflows. Maintain clear navigation and ensure users understand the hierarchy.

{{< sistent-demo name="NestedModalGuidance" />}}

<a id="Usage Guidelines">
  <h2>When to Use Modals</h2>
</a>

<ul>
  <li><p>Requiring immediate user attention for critical information or decisions</p></li>
  <li><p>Collecting user input without navigating away from the current context</p></li>
  <li><p>Confirming destructive or irreversible actions before execution</p></li>
  <li><p>Displaying detailed information that doesn't warrant a separate page</p></li>
  <li><p>Presenting workflows that need to maintain the underlying page state</p></li>
</ul>
