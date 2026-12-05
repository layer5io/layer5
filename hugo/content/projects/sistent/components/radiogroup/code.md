---
title: RadioGroup Code
component: radiogroup
description: 
slug: code
url: /projects/sistent/components/radiogroup/code/
componentName: radiogroup
pageType: code
type: sistent
sistent:
  group: components
  component: radiogroup
  heading: "Radiogroup"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/radiogroup/
  demos: radiogroup
  baseline: true
---

The RadioGroup component lets users select one option from a set of choices. It ensures accessibility and ease of use.

<a id="Basic RadioGroup">
  <h2>Basic RadioGroup</h2>
</a>

<div class="showcase">
{{< sistent-demo name="InlineCode1" />}}
<div class="show-code"><input type="checkbox" id="toggle-radiogroup-example"><label for="toggle-radiogroup-example">Show Code</label>

```jsx
<RadioGroup value={value} onChange={handleChange}>
    <FormControlLabel value="Layer5" control={<Radio />} label="Layer5" />
    <FormControlLabel value="Meshery" control={<Radio />} label="Meshery" />
    <FormControlLabel value="Kanvas" control={<Radio />} label="Kanvas" />
  </RadioGroup>
```

</div>
</div>

<a id="Disabled RadioGroup">
  <h2>Disabled Options</h2>
</a>

<div class="showcase">
{{< sistent-demo name="InlineCode2" />}}
<div class="show-code"><input type="checkbox" id="toggle-radiogroup-disabled"><label for="toggle-radiogroup-disabled">Show Code</label>

```jsx
<RadioGroup value={selectedDisabledOption} onChange={handleDisabledChange}>
  <FormControlLabel value="Layer5" control={<Radio />} label="Layer5" />
  <FormControlLabel value="Meshery-Cloud (Private)" control={<Radio />} label="Meshery-Cloud (Private)" disabled />
  <FormControlLabel value="Sistent Design System" control={<Radio />} label="Sistent Design System" />
</RadioGroup>
```

</div>
</div>

<a id="Row RadioGroup">
  <h2>Row Layout</h2>
</a>

<div class="showcase">
{{< sistent-demo name="InlineCode3" />}}
<div class="show-code"><input type="checkbox" id="toggle-radiogroup-row"><label for="toggle-radiogroup-row">Show Code</label>

```jsx
<RadioGroup row value={selectedRowOption} onChange={handleRowChange}>
  <FormControlLabel value="Contributor" control={<Radio />} label="Contributor" />
  <FormControlLabel value="Community" control={<Radio />} label="Community Member" />
  <FormControlLabel value="Maintainer" control={<Radio />} label="Maintainer" />
</RadioGroup>
```

</div>
</div>

<a id="LabelPlacement RadioGroup">
  <h2>Label Placement</h2>
</a>

<div class="showcase">
{{< sistent-demo name="InlineCode4" />}}
<div class="show-code"><input type="checkbox" id="toggle-radiogroup-label-placement"><label for="toggle-radiogroup-label-placement">Show Code</label>

```jsx
<RadioGroup row value={selectedLabelOption} onChange={handleLabelChange}>
  <FormControlLabel value="end" control={<Radio />} label="End (Default)" labelPlacement="end" />
  <FormControlLabel value="top" control={<Radio />} label="Top" labelPlacement="top" />
  <FormControlLabel value="bottom" control={<Radio />} label="Bottom" labelPlacement="bottom" />
  <FormControlLabel value="start" control={<Radio />} label="Start" labelPlacement="start" /> 
</RadioGroup>
```

</div>
</div>
