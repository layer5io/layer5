---
name: "Text Field"
title: Text Field
component: text-field
description: The TextField component is a versatile input field used to capture user input in forms and user interfaces. It can handle a variety of input types, such as text, numbers, emails, and passwords, and offers built-in styling and validation features.
slug: text-field
url: /projects/sistent/components/text-field/
componentName: text-field
pageType: overview
type: sistent
sistent:
  group: components
  component: text-field
  name: "Text Field"
  heading: "Text Field"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/text-field/
  demos: text-field
  baseline: true
---

<p>
  A Text fileds allow user to enter and edit any text. It mostly present in Forms or dialogue box in UI.
  TextField are crucial and integral elements in an interface. It allows to get data from enetered user.
</p>

<a id="Form Props">
  <h2>Form Props</h2>
</a>
<p>
  Standard form attributes are supported, for example required, disabled, type, etc.
  HelperText attributes is used to give context about a field's input,
  such as how the input will be used.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineOverview1" />}}
</div>
</div>

<a id="Validation">
  <h2>Validation</h2>
</a>
<p>
  The error property toggles the error state. The helperText prop can then be used to provide feedback to the user about the error. As shown below it can be used with variant such as outlined (default), filled, and standard.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineOverview2" />}}
</div>
</div>

<a id="Multiline">
  <h2>Multiline</h2>
</a>
<p>
  The multiline prop transforms the text field into a TextareaAutosize element. Unless the rows prop is set, the height of the text field dynamically matches its content (using TextareaAutosize). You can use the minRows and maxRows props to bound it.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineOverview3" />}}
</div>
</div>

{{< sistent-demo name="InlineOverview4" />}}

{{< sistent-demo name="InlineOverview5" />}}
