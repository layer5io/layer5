---
title: Select Guidance
component: select
description: Select component is a dropdown menu for selecting an option from a list.
slug: guidance
url: /projects/sistent/components/select/guidance/
componentName: select
pageType: guidance
type: sistent
sistent:
  group: components
  component: select
  heading: "Select"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/select/
  demos: select
  baseline: true
---

<a id="Functions">
  <h2>Functions</h2>
</a>

<p>
  The select component can exhibit different state based on the
  context and user input. Since it is usually used within a form
  component, these states can act in response to the user input for
  other components in the form.
</p>

<h3>Disabled</h3>
<p>
  If the component is disabled, the dropdown menu won't display when
  user clicks on the selection area. This behavior is useful when the
  user is not allowed to select any option.
</p>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineGuidance1" />}}
</div>

<h3>Error</h3>
<p>
  This behavior is used to indicate that the user has made an error or
  the selection is not compatible with other form components.
</p>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineGuidance2" />}}
</div>

<h3>Required</h3>
<p>
  If specified, the select component will be required to have an input
  from the user. An asterisk will be displayed next to the label to
  let the user know that the input is required.
</p>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineGuidance3" />}}
</div>

<a id="Customization">
  <h2>Customization</h2>
</a>

<p>
  Additional props can be added to the select component to customize
  its label and dropdown menu to provide use with more context of
  their selection.
</p>

<h3>Label and helper text</h3>
<p>
  The label is optional. If provided, helper text is displayed below
  the component to give the user more context about the component.
</p>

{{< sistent-demo name="InlineGuidance4" />}}

<h3>Placeholder</h3>
<p>
  A placeholder is a short hint or description that is displayed
  inside an input field or select component before the user enters a
  value. It provides a clue to the user about what kind of information
  is expected in the field. The placeholder text disappears when the
  user starts typing or selects an option.
</p>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineGuidance5" />}}
</div>

<h3>Grouping</h3>
<p>
  If the selection options are organized into groups, their groups can
  be displayed within the dropdown menu to assist users in making
  their selection.
</p>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineGuidance6" />}}
</div>

<a id="Multiple select">
  <h2>Multiple select</h2>
</a>

<p>
  The multiple select component allows users to select more than one
  option from the dropdown list. This is useful in scenarios where
  multiple selections are required, such as selecting multiple tags,
  categories, or items.
</p>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineGuidance7" />}}
</div>
