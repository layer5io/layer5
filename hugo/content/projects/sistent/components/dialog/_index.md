---
name: "Dialog"
title: Dialog
component: dialog
description: The Dialog component is a modal window that appears on top of the main content to focus user attention on specific tasks or information. It provides a controlled way to present confirmations, forms, alerts, and detailed content without navigating away from the current context.
slug: dialog
url: /projects/sistent/components/dialog/
componentName: dialog
pageType: overview
type: sistent
sistent:
  group: components
  component: dialog
  name: "Dialog"
  heading: "Dialog"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/dialog/
  demos: dialog
  baseline: true
---

Dialog components provide modal windows that focus user attention on specific tasks or information. They overlay the main content and require user interaction before returning to the underlying interface.

<a id="Basic Example">
  <h3>Basic Example</h3>
</a>

Below is a simple example of how to use the Dialog component.

<div class="row image-container">
{{< sistent-demo name="InlineOverview1" />}}
</div>

<a id="Usage">
  <h2>Usage</h2>
</a>

The component can be used in several main variants:

- **Standard:** Basic modal dialog for confirmations and simple interactions
- **Form:** Dialog containing input fields for data collection
- **Full-screen:** Expanded dialog for complex forms or mobile interfaces
