---
title: Icon Button Code
component: iconbutton
description: IconButton provides an interactive button component that displays only an icon, ideal for compact UIs where space is limited and actions are easily recognizable through iconography.
slug: code
url: /projects/sistent/components/iconbutton/code/
componentName: iconbutton
pageType: code
type: sistent
sistent:
  group: components
  component: iconbutton
  heading: "Iconbutton"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/iconbutton/
  demos: iconbutton
  baseline: true
---

IconButtons provide compact action triggers using iconography, essential for clean, space-efficient interfaces.

<a id="Basic IconButton">
  <h2>Basic IconButton</h2>
</a>

The most basic form of an IconButton with an icon and proper accessibility attributes.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-iconbutton"><label for="toggle-basic-iconbutton">Show Code</label>

```jsx
<IconButton aria-label="edit">
  <FaEdit />
</IconButton>
```

</div>
</div>

<a id="IconButton Sizes">
  <h2>IconButton Sizes</h2>
</a>

IconButtons come in three sizes: small (32px), medium (40px), and large (48px). Choose based on interface requirements and accessibility needs.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-iconbutton-sizes"><label for="toggle-iconbutton-sizes">Show Code</label>

```jsx
<IconButton size="small" aria-label="search">
  <FaSearch />
</IconButton>
<IconButton size="medium" aria-label="edit">
  <FaEdit />
</IconButton>
<IconButton size="large" aria-label="delete">
  <FaTrash />
</IconButton>
```

</div>
</div>

<a id="Colored IconButtons">
  <h2>Colored IconButtons</h2>
</a>

IconButtons can be colored using the color prop to convey different meanings or align with your design system's color palette.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-colored-iconbuttons"><label for="toggle-colored-iconbuttons">Show Code</label>

```jsx
<IconButton color="primary" aria-label="share">
  <FaShare />
</IconButton>
<IconButton color="error" aria-label="delete">
  <FaTrash />
</IconButton>
<IconButton color="success" aria-label="favorite">
  <FaHeart />
</IconButton>
```

</div>
</div>

<a id="Custom Styled IconButton">
  <h2>Custom Styled IconButton</h2>
</a>

You can customize IconButtons using the sx prop to apply custom styling, including background colors, borders, and hover effects.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-custom-styled-iconbutton"><label for="toggle-custom-styled-iconbutton">Show Code</label>

```jsx
<IconButton 
  aria-label="favorite"
  sx={{ 
    backgroundColor: 'primary.main', 
    color: 'white',
    '&:hover': {
      backgroundColor: 'primary.dark',
    }
  }}
>
  <FaHeart />
</IconButton>
```

</div>
</div>

<a id="Disabled IconButton">
  <h2>Disabled IconButton</h2>
</a>

IconButtons can be disabled to prevent user interaction when an action is not available or appropriate.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-disabled-iconbutton"><label for="toggle-disabled-iconbutton">Show Code</label>

```jsx
<IconButton 
  disabled
  aria-label="edit"
>
  <FaEdit />
</IconButton>
```

</div>
</div>
