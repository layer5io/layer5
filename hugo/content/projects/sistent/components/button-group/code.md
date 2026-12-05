---
title: Button Group Code
component: button-group
description: The ButtonGroup component can be used to group related buttons together. It is a container for multiple buttons that can be used to group buttons together and apply styles to them. This component is useful when you have a group of buttons that need to be styled in a similar way.
slug: code
url: /projects/sistent/components/button-group/code/
componentName: button-group
pageType: code
type: sistent
sistent:
  group: components
  component: button-group
  heading: "Button Group"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/button-group/
  demos: button-group
  baseline: true
---

The ButtonGroup component can be used to group related buttons together. It is a container for multiple buttons that can be used to group buttons together and apply styles to them. This component is useful when you have a group of buttons that need to be styled in a similar way.

<a id="Basic Usage">
  <h2>Basic Usage</h2>
</a>

The buttons can be grouped by wrapping them with the ButtonGroup component. They need to be immediate children.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-usage"><label for="toggle-basic-usage">Show Code</label>

```jsx
<ButtonGroup variant="contained" aria-label="Basic bgroup">
  <Button>One</Button>
  <Button>Two</Button>
  <Button>Three</Button>
</ButtonGroup>
```

</div>
</div>

<a id="Button Variant">
  <h2>Button Variant</h2>
</a>

The ButtonGroup component supports three variants: Filled, Outlined, and Text.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-button-variant"><label for="toggle-button-variant">Show Code</label>

```jsx
<ButtonGroup
    variant="contained"
    aria-label="Basic button group"
  >
    <Button>One</Button>
    <Button>Two</Button>
    <Button>Three</Button>
  </ButtonGroup>
  <ButtonGroup variant="outlined" aria-label="Basic bugroup">
    <Button>One</Button>
    <Button>Two</Button>
    <Button>Three</Button>
  </ButtonGroup>
  <ButtonGroup variant="text" aria-label="Basic button group">
    <Button>One</Button>
    <Button>Two</Button>
    <Button>Three</Button>
</ButtonGroup>
```

</div>
</div>

<a id="Vertical Group">
  <h2>Vertical Group</h2>
</a>

The ButtonGroup component can be used to create a vertical group of buttons by setting the vertical prop to true.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-vertical-group"><label for="toggle-vertical-group">Show Code</label>

```jsx
<ButtonGroup
    orientation="vertical"
    variant="contained"
    aria-label="Basic button group"
  >
    <Button>One</Button>
    <Button>Two</Button>
    <Button>Three</Button>
  </ButtonGroup>
  <ButtonGroup
    orientation="vertical"
    variant="outlined"
    aria-label="Basic button group"
  >
    <Button>One</Button>
    <Button>Two</Button>
    <Button>Three</Button>
  </ButtonGroup>
  <ButtonGroup
    orientation="vertical"
    variant="text"
    aria-label="Basic button group"
  >
    <Button>One</Button>
    <Button>Two</Button>
    <Button>Three</Button>
</ButtonGroup>
```

</div>
</div>

<a id="Disable elevation">
  <h2>Disable elevation</h2>
</a>

The ButtonGroup component can be used to create a group of buttons with no elevation by setting the disableElevation prop to true.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-disable-elevation"><label for="toggle-disable-elevation">Show Code</label>

```jsx
<ButtonGroup
  disableElevation
  variant="contained"
  aria-label="Basic button group"
>
  <Button>One</Button>
  <Button>Two</Button>
  <Button>Three</Button>
</ButtonGroup>
```

</div>
</div>

<a id="Sizes">
  <h2>Sizes</h2>
</a>

For now, two different sizes of buttons exist: 56px height and 48px height.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-sizes"><label for="toggle-sizes">Show Code</label>

```jsx
<ButtonGroup
    size="small"
    variant="contained"
    aria-label="Basic button group"
  >
    <Button>One</Button>
    <Button>Two</Button>
    <Button>Three</Button>
  </ButtonGroup>
  <ButtonGroup
    size="medium"
    variant="contained"
    aria-label="Basic button group"
  >
    <Button>One</Button>
    <Button>Two</Button>
    <Button>Three</Button>
  </ButtonGroup>
  <ButtonGroup
    size="large"
    variant="contained"
    aria-label="Basic button group"
  >
    <Button>One</Button>
    <Button>Two</Button>
    <Button>Three</Button>
</ButtonGroup>
```

</div>
</div>

<a id="Full Width">
  <h2>Full Width</h2>
</a>

The ButtonGroup component can be used to create a group of buttons that take up the full width of the container by setting the fullWidth prop to true.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode6" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-full-width"><label for="toggle-full-width">Show Code</label>

```jsx
<ButtonGroup
  fullWidth
  variant="contained"
  aria-label="Basic button group"
>
  <Button>One</Button>
  <Button>Two</Button>
  <Button>Three</Button>
</ButtonGroup>
```

</div>
</div>
