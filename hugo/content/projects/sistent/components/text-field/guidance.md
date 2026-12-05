---
title: Text Field Guidance
component: text-field
description: The TextField component is a versatile input field used to capture user input in forms and user interfaces. It can handle a variety of input types, such as text, numbers, emails, and passwords, and offers built-in styling and validation features.
slug: guidance
url: /projects/sistent/components/text-field/guidance/
componentName: text-field
pageType: guidance
type: sistent
sistent:
  group: components
  component: text-field
  heading: "Text Field"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/text-field/
  demos: text-field
  baseline: true
---

<p>
  For proper application, these TextField can be used for different
  purposes. It can be effectively used in any project to increase User
  Interaction. Lets see how can we use TextField effectively in our
  project.
</p>

<a id="Basic TextField">
  <h2>Basic TextField</h2>
</a>
<p>
  The TextField wrapper component is a complete form control including
  a label, variant, helper text etc. TextField comes with three
  variants: outlined (default), filled, and standard.
</p>

<h3>Outlined (default)</h3>
<p>
  Outlined TextField are TextField that do not have a fill, but have a
  border or stroke to define its bounding box as well as a text label
  to convey a thought for users to take action upon. Colors can also
  be used to style these buttons in order to fit into the theme align
  with brand guidelines.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance1" />}}
</div>
</div>

<h3>Filled</h3>
<p>
  Filled TextField are TextField that consist a background color fill
  and a text in it. Depending on the theme or intended action, the
  color fill can range from a primary brand color to any other
  applicable color in a brand’s color palette.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance2" />}}
</div>
</div>

<h3>Standard</h3>
<p>
  Standard TextField are TextField that do not have background color
  fill and a text in it. Colors can also be used to style these
  buttons in order to fit into the theme align with brand guidelines.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance3" />}}
</div>
</div>

<a id="When to use different properties?">
  <h2>When to use different properties?</h2>
</a>
<p>
  You might come across in a situation you needed some helper text,
  field with number, disabled field etc. Let's see different
  properties availble for TextField.
</p>

<h3>Type prop</h3>
<p>Type prop can have a value such as password, number or text.</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance4" />}}
</div>
</div>

<h3>Helper Text</h3>
<p>
  Helper text also very effective for your form or for better
  understanding.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance5" />}}
</div>
</div>

<h3>Error</h3>
<p>
  Error handling is very important for UI. User might come in
  sitatution where they enter invalid value or forget to enter any
  data in TextField. Here come error prop helps to indicate partucular
  field are required or user have entered invalid value.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance6" />}}
</div>
</div>
