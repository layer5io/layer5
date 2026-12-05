---
title: Select Code
component: select
description: Select component is a dropdown menu for selecting an option from a list.
slug: code
url: /projects/sistent/components/select/code/
componentName: select
pageType: code
type: sistent
sistent:
  group: components
  component: select
  heading: "Select"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/select/
  demos: select
  baseline: true
---

<a id="Select variants">
  <h2>Select variants</h2>
</a>
<p>
  The select comes in three types: Outlined, Filled, and Standard. To
  specify the variant, pass a value to the variant prop.
</p>

<h3>Outlined</h3>
<p>
  If not specified, the default variant of the select if outlined.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-outlined-selection"><label for="toggle-outlined-selection">Show Code</label>

```jsx
<Select>
  <MenuItem value={10}>Ten</MenuItem>
  <MenuItem value={20}>Twenty</MenuItem>
  <MenuItem value={30}>Thirty</MenuItem>
</Select>
```

</div>
</div>

<h3>Filled</h3>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-filled-selection"><label for="toggle-filled-selection">Show Code</label>

```jsx
<Select variant="filled">
  <MenuItem value={10}>Ten</MenuItem>
  <MenuItem value={20}>Twenty</MenuItem>
  <MenuItem value={30}>Thirty</MenuItem>
</Select>
```

</div>
</div>

<h3>Standard</h3>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-standard-selection"><label for="toggle-standard-selection">Show Code</label>

```jsx
<Select variant="standard">
  <MenuItem value={10}>Ten</MenuItem>
  <MenuItem value={20}>Twenty</MenuItem>
  <MenuItem value={30}>Thirty</MenuItem>
</Select>
```

</div>
</div>

<a id="Sizes">
  <h2>Sizes</h2>
</a>

<p>
  There are 3 size option for the select component: autowidth, small,
  and fullWidth. Depending on the size of the select, different prop
  can be passed to the component.
</p>

<h3>Autowidth</h3>
<p>
  An autoWidth option is passed to the component to enable this
  attribute
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-size-auto"><label for="toggle-size-auto">Show Code</label>

```jsx
<Select autoWidth>
  <MenuItem value={10}>Ten</MenuItem>
  <MenuItem value={20}>Twenty</MenuItem>
  <MenuItem value={30}>Thirty</MenuItem>
</Select>
```

</div>
</div>

<h3>Small</h3>
<p>
  To generate small select, pass a size prop with a value of small
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-size-small"><label for="toggle-size-small">Show Code</label>

```jsx
<Select size="small">
  <MenuItem value={10}>Ten</MenuItem>
  <MenuItem value={20}>Twenty</MenuItem>
  <MenuItem value={30}>Thirty</MenuItem>
</Select>
```

</div>
</div>

<h3>Full width</h3>
<p>
  The select will expand the full width of its parent when passed
  fullWidth prop
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode6" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-size-fullwidth"><label for="toggle-size-fullwidth">Show Code</label>

```jsx
<Select fullWidth>
  <MenuItem value={10}>Ten</MenuItem>
  <MenuItem value={20}>Twenty</MenuItem>
  <MenuItem value={30}>Thirty</MenuItem>
</Select>
```

</div>
</div>

<a id="Customization">
  <h2>Customization</h2>
</a>

<h3>Label</h3>
<p>
  To add a label to the select component, wrap it inside a FormControl
  component. Add an InputLabel component and link it to the select
  component using the labelId prop. Ensure the label prop in the
  Select component matches the InputLabel text.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode7" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-customize-label"><label for="toggle-customize-label">Show Code</label>

```jsx
<FormControl sx={{ width: "200px" }}>
  <InputLabel id="demo-select-label">Age</InputLabel>
  <Select
    labelId="demo-select-label"
    label="Age"
  >
    <MenuItem value={10}>Ten</MenuItem>
    <MenuItem value={20}>Twenty</MenuItem>
    <MenuItem value={30}>Thirty</MenuItem>
  </Select>
</FormControl>
```

</div>
</div>

<h3>Helper text</h3>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode8" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-customize-helper-text"><label for="toggle-customize-helper-text">Show Code</label>

```jsx
<FormControl sx={{ width: "200px" }}>
  <Select>
    <MenuItem value={10}>Ten</MenuItem>
    <MenuItem value={20}>Twenty</MenuItem>
    <MenuItem value={30}>Thirty</MenuItem>
  </Select>
  <FormHelperText>This is a helper text</FormHelperText>
</FormControl>
```

</div>
</div>

<h3>Placeholder</h3>
<p>
  To add a placeholder, use the renderValue prop to display a
  placeholder text when no value is selected.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode9" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-customize-placeholder"><label for="toggle-customize-placeholder">Show Code</label>

```jsx
const [selectedAge, setSelectedAge] = React.useState("");

<Select
  onChange={(e) => setSelectedAge(e.target.value)}
  renderValue={() => {
    if (selectedAge == "") return <em>Select an age</em>;
    return selectedAge;
  }}
  value={selectedAge}
  displayEmpty
>
  <MenuItem value={10}>Ten</MenuItem>
  <MenuItem value={20}>Twenty</MenuItem>
  <MenuItem value={30}>Thirty</MenuItem>
</Select>
```

</div>
</div>

<h3>Grouping</h3>
To group selection options, use the ListSubheader component to create
headers for each group within the dropdown menu. This helps users to
easily navigate and find the options they need.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode10" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-customize-grouping"><label for="toggle-customize-grouping">Show Code</label>

```jsx
<Select>
  <ListSubheader muiSkipListHighlight>Group 1</ListSubheader>
  <MenuItem value={10}>Ten</MenuItem>
  <MenuItem value={20}>Twenty</MenuItem>
  <ListSubheader muiSkipListHighlight>Group 2</ListSubheader>
  <MenuItem value={30}>Thirty</MenuItem>
  <MenuItem value={40}>Fourty</MenuItem>
  <ListSubheader muiSkipListHighlight>Group 3</ListSubheader>
  <MenuItem value={50}>Fifty</MenuItem>
  <MenuItem value={60}>Sixty</MenuItem>
</Select>
```

</div>
</div>

<p>
  Additional props such as error, required, and disabled can be passed
  to the select component to customize its behavior.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode11" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-behavior-error-disabled"><label for="toggle-behavior-error-disabled">Show Code</label>

```jsx
<Select disabled>
  <MenuItem value={10}>Ten</MenuItem>
  <MenuItem value={20}>Twenty</MenuItem>
  <MenuItem value={30}>Thirty</MenuItem>
</Select>
<Select error>
  <MenuItem value={10}>Ten</MenuItem>
  <MenuItem value={20}>Twenty</MenuItem>
  <MenuItem value={30}>Thirty</MenuItem>
</Select>
```

</div>
</div>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode12" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-behavior-required"><label for="toggle-behavior-required">Show Code</label>

```jsx
<FormControl required>
  <InputLabel id="demo-select-label-outlined">Age</InputLabel>
  <Select
    labelId="demo-select-label-outlined"
    label="Age"
  >
    <MenuItem value={10}>Ten</MenuItem>
    <MenuItem value={20}>Twenty</MenuItem>
    <MenuItem value={30}>Thirty</MenuItem>
  </Select>
</FormControl>
```

</div>
<p><strong>NOTE:</strong></p>
<p>
When the select component is marked as required, an asterisk is
  added to the label to indicate this to the user. It is recommended
  to use this feature in conjunction with the label for better
  clarity.
</p>
</div>

<a id="Multi-select">
  <h2>Multi-select</h2>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode13" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-multiselect"><label for="toggle-multiselect">Show Code</label>

```jsx
const [multipleAges, setMultipleAges] = React.useState([]);
const handleMultiplSelect = (event) => {
  let agesList = event.target.value;
  setMultipleAges(agesList);
};

<Select
  multiple
  input={<OutlinedInput label="Name" />}
  value={multipleAges}
  onChange={handleMultiplSelect}
>
  <MenuItem value={10}>Ten</MenuItem>
  <MenuItem value={20}>Twenty</MenuItem>
  <MenuItem value={30}>Thirty</MenuItem>
</Select>
```

</div>
</div>
