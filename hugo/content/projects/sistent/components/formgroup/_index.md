---
name: "Form Group"
title: Form Group
component: formgroup
description: FormGroup is a wrapper component used to group multiple form controls such as checkboxes or switches together, providing consistent spacing and layout.
slug: formgroup
url: /projects/sistent/components/formgroup/
componentName: formgroup
pageType: overview
type: sistent
sistent:
  group: components
  component: formgroup
  name: "Form Group"
  heading: "Formgroup"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/formgroup/
  demos: formgroup
  baseline: true
---

<a id="Usage">
  <h2>Usage</h2>
</a>

The `FormGroup` component is a wrapper used to group form controls like checkboxes and switches together. It provides consistent vertical or horizontal layout and spacing for multiple related form inputs.

It is commonly used alongside `FormControlLabel` to pair each control with a descriptive label.

<a id="Example">
  <h2>Example</h2>
</a>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineOverview1" />}}
</div>

<a id="Accessibility">
  <h2>Accessibility</h2>
</a>

FormGroup works best when wrapped inside a `FormControl` with a `FormLabel` to provide a group label for screen readers. This ensures assistive technologies can correctly identify and describe the group of related controls.

<a id="Further">
  <h2>Learn More</h2>
</a>

Visit the **Guidance** tab for best practices and the **Code** tab for implementation details.
