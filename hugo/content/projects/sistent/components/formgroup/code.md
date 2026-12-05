---
title: Form Group Code
component: formgroup
description: FormGroup is a wrapper component used to group multiple form controls such as checkboxes or switches together, providing consistent spacing and layout.
slug: code
url: /projects/sistent/components/formgroup/code/
componentName: formgroup
pageType: code
type: sistent
sistent:
  group: components
  component: formgroup
  heading: "Formgroup"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/formgroup/
  demos: formgroup
  baseline: true
---

<a id="Basic-Usage">
  <h2>Basic Usage</h2>
</a>

The most common use case for FormGroup is grouping checkboxes together with labels.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-form-group"><label for="toggle-basic-form-group">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <FormGroup>
    <FormControlLabel control={<Checkbox />} label="Option One" />
    <FormControlLabel control={<Checkbox defaultChecked />} label="Option Two" />
  </FormGroup>
</SistentThemeProvider>
```

</div>
</div>

<a id="Row-Layout">
  <h2>Row Layout</h2>
</a>

Use the <code>row</code> prop to display form controls horizontally.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-row-form-group"><label for="toggle-row-form-group">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <FormGroup row>
    <FormControlLabel control={<Checkbox defaultChecked />} label="Option A" />
    <FormControlLabel control={<Checkbox />} label="Option B" />
    <FormControlLabel control={<Checkbox />} label="Option C" />
  </FormGroup>
</SistentThemeProvider>
```

</div>
</div>

<a id="With-Switches">
  <h2>With Switches</h2>
</a>

FormGroup works seamlessly with Switch components for toggle-based settings.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-switch-form-group"><label for="toggle-switch-form-group">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <FormGroup>
    <FormControlLabel control={<Switch defaultChecked />} label="Email Notifications" />
    <FormControlLabel control={<Switch />} label="Push Notifications" />
    <FormControlLabel control={<Switch />} label="SMS Notifications" />
  </FormGroup>
</SistentThemeProvider>
```

</div>
</div>

<a id="Accessible-Group">
  <h2>Accessible Group</h2>
</a>

Wrap FormGroup inside a <code>FormControl</code> with a <code>FormLabel</code> for full accessibility support.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-accessible-form-group"><label for="toggle-accessible-form-group">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <FormControl component="fieldset">
    <FormLabel component="legend">Select Preferences</FormLabel>
    <FormGroup>
      <FormControlLabel control={<Checkbox defaultChecked />} label="Option A" />
      <FormControlLabel control={<Checkbox />} label="Option B" />
      <FormControlLabel control={<Checkbox />} label="Option C" />
    </FormGroup>
  </FormControl>
</SistentThemeProvider>
```

</div>
</div>
