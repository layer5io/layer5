---
title: Form Control Code
component: formcontrol
description: FormControl provides context such as filled/focused/error/required for form inputs. It's a fundamental building block for creating consistent form layouts.
slug: code
url: /projects/sistent/components/formcontrol/code/
componentName: formcontrol
pageType: code
type: sistent
sistent:
  group: components
  component: formcontrol
  heading: "Formcontrol"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/formcontrol/
  demos: formcontrol
  baseline: true
---

<a id="Basic Usage">
  <h2>Basic Usage</h2>
</a>
<p>
  The most common use case for FormControl is wrapping form inputs with labels.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-form-control"><label for="toggle-basic-form-control">Show Code</label>

```jsx
<FormControl sx={{ width: "200px" }}>
  <InputLabel id="demo-form-control-label">Name</InputLabel>
  <Select
    labelId="demo-form-control-label"
    id="demo-form-control"
    label="Name"
  >
    <MenuItem value="john">John</MenuItem>
    <MenuItem value="jane">Jane</MenuItem>
    <MenuItem value="bob">Bob</MenuItem>
  </Select>
</FormControl>
```

</div>
</div>

<a id="Full Width">
  <h2>Full Width</h2>
</a>
<p>
  Use the <code>fullWidth</code> prop to make the FormControl take the full width of its container.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-full-width-form-control"><label for="toggle-full-width-form-control">Show Code</label>

```jsx
<FormControl fullWidth>
  <TextField
    label="Full Width Input"
    variant="outlined"
    placeholder="This input takes full width"
  />
</FormControl>
```

</div>
</div>

<a id="Required Fields">
  <h2>Required Fields</h2>
</a>
<p>
  Add the <code>required</code> prop to indicate that a field must be filled.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-required-form-control"><label for="toggle-required-form-control">Show Code</label>

```jsx
<FormControl sx={{ width: "200px" }} required>
  <InputLabel id="demo-required-label">Required Field</InputLabel>
  <Select
    labelId="demo-required-label"
    id="demo-required"
    label="Required Field"
  >
    <MenuItem value="option1">Option 1</MenuItem>
    <MenuItem value="option2">Option 2</MenuItem>
  </Select>
</FormControl>
```

</div>
</div>

<a id="Error State">
  <h2>Error State</h2>
</a>
<p>
  Use the <code>error</code> prop to indicate validation errors.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-error-form-control"><label for="toggle-error-form-control">Show Code</label>

```jsx
<FormControl sx={{ width: "200px" }} error>
  <InputLabel id="demo-error-label">Email</InputLabel>
  <Select
    labelId="demo-error-label"
    id="demo-error"
    label="Email"
  >
    <MenuItem value="email1">email1@example.com</MenuItem>
    <MenuItem value="email2">email2@example.com</MenuItem>
  </Select>
</FormControl>
```

</div>
</div>

<a id="Disabled State">
  <h2>Disabled State</h2>
</a>
<p>
  The <code>disabled</code> prop prevents user interaction with the form control.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-disabled-form-control"><label for="toggle-disabled-form-control">Show Code</label>

```jsx
<FormControl sx={{ width: "200px" }} disabled>
  <InputLabel id="demo-disabled-label">Disabled Field</InputLabel>
  <Select
    labelId="demo-disabled-label"
    id="demo-disabled"
    label="Disabled Field"
  >
    <MenuItem value="option1">Option 1</MenuItem>
    <MenuItem value="option2">Option 2</MenuItem>
  </Select>
</FormControl>
```

</div>
</div>

<a id="Size Variants">
  <h2>Size Variants</h2>
</a>
<p>
  FormControl supports <code>small</code> and <code>medium</code> sizes.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode6" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-size-form-control"><label for="toggle-size-form-control">Show Code</label>

```jsx
<FormControl sx={{ width: "200px" }} size="small">
  <InputLabel id="demo-small-label">Small Size</InputLabel>
  <Select
    labelId="demo-small-label"
    id="demo-small"
    label="Small Size"
  >
    <MenuItem value="small">Small Option</MenuItem>
  </Select>
</FormControl>

<FormControl sx={{ width: "200px" }} size="medium">
  <InputLabel id="demo-medium-label">Medium Size</InputLabel>
  <Select
    labelId="demo-medium-label"
    id="demo-medium"
    label="Medium Size"
  >
    <MenuItem value="medium">Medium Option</MenuItem>
  </Select>
</FormControl>
```

</div>
</div>
