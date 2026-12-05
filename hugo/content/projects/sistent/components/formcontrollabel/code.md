---
title: Form Control Label Code
component: formcontrollabel
description: The `FormControlLabel` component wraps controls like checkboxes, radios, and switches, adding a label to the right side by default. It improves accessibility and user experience by combining form elements with clear labeling.
slug: code
url: /projects/sistent/components/formcontrollabel/code/
componentName: formcontrollabel
pageType: code
type: sistent
sistent:
  group: components
  component: formcontrollabel
  heading: "Formcontrollabel"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/formcontrollabel/
  demos: formcontrollabel
  baseline: true
---

<h3>With Checkbox</h3>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-formcontrollabel-checkbox"><label for="toggle-formcontrollabel-checkbox">Show Code</label>

```jsx
<FormControlLabel
  control={<Checkbox />}
  label="Accept Terms"
/>
```

</div>
</div>

<h3>Disabled Example</h3>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-formcontrollabel-disabled"><label for="toggle-formcontrollabel-disabled">Show Code</label>

```jsx
<FormControlLabel
  control={<Checkbox disabled />}
  label="Disabled Option"
  disabled
/>
```

</div>
</div>

<h3>With Radio Button</h3>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-formcontrollabel-radio"><label for="toggle-formcontrollabel-radio">Show Code</label>

```jsx
<FormControlLabel
  control={<Radio />}
  label="Option A"
/>
```

</div>
</div>

<h3>With Switch</h3>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-formcontrollabel-switch"><label for="toggle-formcontrollabel-switch">Show Code</label>

```jsx
<FormControlLabel
  control={<Switch />}
  label="Enable Notifications"
/>
```

</div>
</div>
