---
name: "Modal"
title: Modal
component: modal
description: A modal is a container that appears in front of the main content on a page, providing important information or an actionable piece of content for users to execute. Modals focus user attention and prevent interaction with the underlying page until dismissed.
slug: modal
url: /projects/sistent/components/modal/
componentName: modal
pageType: overview
type: sistent
sistent:
  group: components
  component: modal
  name: "Modal"
  heading: "Modal"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/modal/
  demos: modal
  baseline: true
---

The Modal component is essential for communicating important information and collecting user input without losing context. It provides immediate focus and ensures users complete required actions before proceeding.

<a id="Basic Example">
  <h2>Basic Modal</h2>
</a>

A simple modal with basic content and standard dismiss functionality. This is the default behavior for displaying information to users.

<div class="showcase">
{{< sistent-demo name="InlineOverview1" />}}
</div>

<a id="Modal Types">
  <h2>Modal Variations</h2>
</a>

The Modal component supports various types and configurations to handle different use cases and user interactions.

<ul>
  <li><p><b>Basic Modal:</b> Simple content display with minimal interaction</p></li>
  <li><p><b>Confirmation Modal:</b> Require user confirmation for important or destructive actions</p></li>
  <li><p><b>Action Modal:</b> Facilitate task completion with forms and interactive controls</p></li>
  <li><p><b>Informational Modal:</b> Provide detailed information, help content, or contextual guidance</p></li>
  <li><p><b>Warning Modal:</b> Alert users to potential issues or important considerations</p></li>
  <li><p><b>Success Modal:</b> Confirm successful completion of actions with positive feedback</p></li>
  <li><p><b>Error Modal:</b> Communicate failures or issues requiring user attention</p></li>
  <li><p><b>Nested Modal:</b> Secondary modals that open from within existing modals</p></li>
</ul>
