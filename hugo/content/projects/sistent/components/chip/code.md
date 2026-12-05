---
title: Chip Code
component: chip
description: Chips are compact elements that represent an input, attribute, or action. They allow users to enter information, make selections, filter content, or trigger actions.
slug: code
url: /projects/sistent/components/chip/code/
componentName: chip
pageType: code
type: sistent
sistent:
  group: components
  component: chip
  heading: "Chip"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/chip/
  demos: chip
  baseline: true
---

Chips can be used to display information, enable user interaction, and provide a way to input or filter data.

<a id="Basic Chip">
  <h2>Basic Chip</h2>
</a>

The chip comes in different types: Basic, Clickable, and Deletable.

<h3>Basic Chip</h3>

Basic chips display simple information and are typically non-interactive. They're useful for showing tags, categories, or labels.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-chip"><label for="toggle-basic-chip">Show Code</label>

```jsx
<Chip label="Basic Chip" />
```

</div>
</div>

<h3>Clickable Chip</h3>

Clickable chips respond to user interaction and can trigger actions when clicked.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-clickable-chip"><label for="toggle-clickable-chip">Show Code</label>

```jsx
<Chip label="Clickable" clickable />
```

</div>
</div>

<h3>Deletable Chip</h3>

Deletable chips include a delete icon that allows users to remove them.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-deletable-chip"><label for="toggle-deletable-chip">Show Code</label>

```jsx
<Chip label="Deletable" onDelete={() => {}} />
```

</div>
</div>

<a id="Variants">
  <h2>Variants</h2>
</a>

Chips come in different visual styles: filled and outlined.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-chip-variants"><label for="toggle-chip-variants">Show Code</label>

```jsx
<Chip label="Filled" variant="filled" />
<Chip label="Outlined" variant="outlined" />
```

</div>
</div>

<a id="Sizes">
  <h2>Sizes</h2>
</a>

Chips are available in different sizes: small and medium.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-chip-sizes"><label for="toggle-chip-sizes">Show Code</label>

```jsx
<Chip label="Small" size="small" />
<Chip label="Medium" size="medium" />
```

</div>
</div>

<a id="Logo Chip">
  <h2>Logo Chip</h2>
</a>

Chips can display icons alongside text labels for enhanced visual identification.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode6" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-logo-chip"><label for="toggle-logo-chip">Show Code</label>

```jsx
<Chip label="Design" variant="outlined" icon={<DesignIcon />} />
```

</div>
</div>

<a id="Colors">
  <h2>Colors</h2>
</a>

Chips can use different colors to convey meaning or status.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode7" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-chip-colors"><label for="toggle-chip-colors">Show Code</label>

```jsx
<Chip label="Primary" color="primary" />
<Chip label="Secondary" color="secondary" />
<Chip label="Success" color="success" />
<Chip label="Error" color="error" />
```

</div>
</div>
