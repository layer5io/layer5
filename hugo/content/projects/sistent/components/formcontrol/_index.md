---
name: "Form Control"
title: Form Control
component: formcontrol
description: FormControl is a context provider component that provides context such as filled/focused/error/required for form inputs.
slug: formcontrol
url: /projects/sistent/components/formcontrol/
componentName: formcontrol
pageType: overview
type: sistent
sistent:
  group: components
  component: formcontrol
  name: "Form Control"
  heading: "Formcontrol"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/formcontrol/
  demos: formcontrol
  baseline: true
---

<a id="Usage">
  <h2>Usage</h2>
</a>
The `FormControl` component is a wrapper that provides context for form inputs.
Relying on the context provides high flexibility and ensures that the state always
stays consistent across the children of the `FormControl`. This context is used by
the following components:
* `FormLabel`
* `FormHelperText`
* `Input`
* `InputLabel`

**Warning:** You should only ever have one input-like component (Input, Select, etc.)
inside a single FormControl. If you have multiple, the state logic will break.
<a id="Example">
  <h2>Example</h2>
</a>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineOverview1" />}}
</div>

<a id="Accessibility">
  <h2>Accessibility</h2>
</a>

FormControl automatically handles accessibility attributes and provides proper labeling for screen readers. It ensures that form controls are properly associated with their labels and error states.

<a id="Further">
  <h2>Learn More</h2>
</a>

Visit the **Guidance** tab for best practices and the **Code** tab for implementation details.
