---
title: RadioGroup Guidance
component: radiogroup
description: The Radio Group allows the user to select one option from a set.
slug: guidance
url: /projects/sistent/components/radiogroup/guidance/
componentName: radiogroup
pageType: guidance
type: sistent
sistent:
  group: components
  component: radiogroup
  heading: "Radiogroup"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/radiogroup/
  demos: radiogroup
  baseline: true
---

The RadioGroup component in React is used to present a set of mutually exclusive options, where only one option can be selected at a time. It is commonly used in forms and settings.

<a id="Function">
  <h2>Function</h2>
</a>

The RadioGroup component helps achieve the following functions:

<ul>
  <li><strong>Single Selection:</strong> Ensures that only one option can be selected at a time, making it ideal for mutually exclusive choices.</li>
  <li><strong>Form Inputs:</strong> Commonly used in forms where users need to select from predefined options, such as survey questions or settings.</li>
  <li><strong>Custom UI Controls:</strong> Can be styled and customized to fit different design requirements and themes.</li>
</ul>

<a id="Props">
  <h2>Props</h2>
</a>

The RadioGroup component accepts the following props to customize its behavior and appearance.

{{< sistent-demo name="InlineGuidance1" >}}
<table>
<thead>
<tr><th>Name</th><th>Type</th><th>Description</th></tr>
</thead>
<tbody>
<tr>
<td><code>children</code></td>
<td><code>node</code></td>
<td>The content of the component, typically a set of FormControlLabel elements.</td>
</tr>
<tr>
<td><code>defaultValue</code></td>
<td><code>any</code></td>
<td>The default value. Use when the component is not controlled.</td>
</tr>
<tr>
<td><code>name</code></td>
<td><code>string</code></td>
<td>The name used to reference the value of the control. If you don't provide this prop, it falls back to a randomly generated name.</td>
</tr>
<tr>
<td><code>onChange</code></td>
<td><code>func</code></td>
<td>Callback fired when a radio button is selected.</td>
</tr>
<tr>
<td><code>row</code></td>
<td><code>bool</code></td>
<td>If<code>true</code>, the radio buttons will be arranged horizontally.</td>
</tr>
<tr>
<td><code>size</code></td>
<td><code>string</code></td>
<td>The size of the component. One of:<code>'small'</code>,<code>'medium'</code>(default).</td>
</tr>
<tr>
<td><code>value</code></td>
<td><code>any</code></td>
<td>Value of the selected radio button. The DOM API casts this to a string.</td>
</tr>
</tbody>
</table>
{{< /sistent-demo >}}

<a id="BestPractices">
  <h2>Best Practices</h2>
</a>

<ul>
  <li><strong>Single-choice only:</strong> Use RadioGroup when users must select just one option from a set. For multiple selections, use checkboxes instead.</li>
  <li><strong>Clear labeling:</strong> Provide short, descriptive labels for each radio option to help users understand their choices quickly.</li>
  <li><strong>Logical grouping:</strong> Visually and semantically group related radio options together to improve clarity and accessibility.</li>
  <li><strong>Default selection:</strong> Set a sensible default value to guide users and streamline their decision-making process.</li>
  <li><strong>Horizontal layout:</strong> Use the <code>row</code> prop for horizontal alignment when space is limited or when options are closely related.</li>
</ul>
