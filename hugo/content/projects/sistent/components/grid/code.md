---
title: Grid Code
component: grid
description: The responsive layout grid adapts to screen size and orientation, ensuring consistency across layouts. It uses CSS Flexbox for high flexibility and provides a 12-column system with customizable breakpoints.
slug: code
url: /projects/sistent/components/grid/code/
componentName: grid
pageType: code
type: sistent
sistent:
  group: components
  component: grid
  heading: "Grid"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/grid/
  demos: grid
  baseline: true
---

The Grid component provides a flexible foundation for creating responsive layouts. Here are practical code examples showing different usage patterns.

<a id="Basic Grid">
  <h2>Basic Grid</h2>
</a>

Create a basic grid layout with container and size props. The size prop accepts values from 1-12 representing column spans.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-grid"><label for="toggle-basic-grid">Show Code</label>

```jsx
<Grid2 container spacing={2}>
  <Grid2 size={5}>
    <Item>size=5</Item>
  </Grid2>
  <Grid2 size={5}>
    <Item>size=5</Item>
  </Grid2>
  <Grid2 size={6}>
    <Item>size=6</Item>
  </Grid2>
  <Grid2 size={6}>
    <Item>size=6</Item>
  </Grid2>
</Grid2>
```

</div>
</div>

<a id="Responsive Grid">
  <h2>Responsive Grid</h2>
</a>

Use breakpoint objects to define different layouts for different screen sizes. Each breakpoint applies to that size and larger unless overridden.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-responsive-grid"><label for="toggle-responsive-grid">Show Code</label>

```jsx
<Grid2 container spacing={2}>
  <Grid2 size={{ xs: 6, md: 8 }}>
    <Item>xs=6 md=8</Item>
  </Grid2>
  <Grid2 size={{ xs: 6, md: 4 }}>
    <Item>xs=6 md=4</Item>
  </Grid2>
  <Grid2 size={{ xs: 6, md: 4 }}>
    <Item>xs=6 md=4</Item>
  </Grid2>
  <Grid2 size={{ xs: 6, md: 8 }}>
    <Item>xs=6 md=8</Item>
  </Grid2>
</Grid2>
```

</div>
</div>

<a id="Grid Spacing">
  <h2>Grid Spacing</h2>
</a>

Control the space between grid items using the spacing prop. The value corresponds to theme spacing units.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-grid-spacing"><label for="toggle-grid-spacing">Show Code</label>

```jsx
<Grid2 container spacing={3}>
  <Grid2 size={6}>
    <Item>Item 1</Item>
  </Grid2>
  <Grid2 size={6}>
    <Item>Item 2</Item>
  </Grid2>
  <Grid2 size={6}>
    <Item>Item 3</Item>
  </Grid2>
  <Grid2 size={6}>
    <Item>Item 4</Item>
  </Grid2>
</Grid2>
```

</div>
</div>

<h3>Row and Column Spacing</h3>

Use rowSpacing and columnSpacing for independent control over row and column gaps.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-row-column-spacing"><label for="toggle-row-column-spacing">Show Code</label>

```jsx
<Grid2 container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
  <Grid2 size={6}>
    <Item>1</Item>
  </Grid2>
  <Grid2 size={6}>
    <Item>2</Item>
  </Grid2>
  <Grid2 size={6}>
    <Item>3</Item>
  </Grid2>
  <Grid2 size={6}>
    <Item>4</Item>
  </Grid2>
</Grid2>
```

</div>
</div>

<a id="Auto Layout">
  <h2>Auto Layout</h2>
</a>

Use flexible sizing options for dynamic layouts that adapt to content.

<h3>Growing Columns</h3>

Use `size="grow"` to make columns take up available space equally.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-growing-columns"><label for="toggle-growing-columns">Show Code</label>

```jsx
<Grid2 container spacing={3}>
  <Grid2 size="grow">
    <Item>size=grow</Item>
  </Grid2>
  <Grid2 size={6}>
    <Item>size=6</Item>
  </Grid2>
</Grid2>
```

</div>
</div>

<h3>Variable Width Content</h3>

Use `size="auto"` to size columns based on their content width.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode6" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-variable-width"><label for="toggle-variable-width">Show Code</label>

```jsx
<Grid2 container spacing={3}>
  <Grid2 size="auto">
    <Item>size=auto</Item>
  </Grid2>
  <Grid2 size={6}>
    <Item>size=6</Item>
  </Grid2>
</Grid2>
```

</div>
</div>

<a id="Grid Offset">
  <h2>Grid Offset</h2>
</a>

Use the offset prop to push grid items to the right, creating gaps or asymmetrical layouts.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode7" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-grid-offset"><label for="toggle-grid-offset">Show Code</label>

```jsx
<Grid2 container spacing={3}>
  <Grid2 size={{ xs: 6, md: 2 }} offset={{ xs: 3, md: 0 }}>
    <Item>1</Item>
  </Grid2>
  <Grid2 size={{ xs: 4, md: 2 }} offset={{ md: 'auto' }}>
    <Item>2</Item>
  </Grid2>
  <Grid2 size={{ xs: 4, md: 2 }} offset={{ xs: 4, md: 0 }}>
    <Item>3</Item>
  </Grid2>
  <Grid2 size={{ xs: 'grow', md: 6 }} offset={{ md: 2 }}>
    <Item>4</Item>
  </Grid2>
</Grid2>
```

</div>
</div>

<a id="Centered Content">
  <h2>Centered Content</h2>
</a>

Center content within grid items using flexbox properties directly on the Grid component.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode8" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-centered-content"><label for="toggle-centered-content">Show Code</label>

```jsx
<Grid2 container spacing={2} minHeight={160}>
  <Grid2 
    display="flex" 
    justifyContent="center" 
    alignItems="center" 
    size="grow"
  >
    <Avatar sx={{ bgcolor: 'primary.main' }}>A</Avatar>
  </Grid2>
  <Grid2 
    display="flex" 
    justifyContent="center" 
    alignItems="center"
  >
    <Avatar sx={{ bgcolor: 'secondary.main' }}>B</Avatar>
  </Grid2>
  <Grid2 
    display="flex" 
    justifyContent="center" 
    alignItems="center" 
    size="grow"
  >
    <Avatar sx={{ bgcolor: 'error.main' }}>C</Avatar>
  </Grid2>
</Grid2>
```

</div>
</div>

<a id="Column Direction">
  <h2>Column Direction</h2>
</a>

Use the `direction="column"` prop to stack grid items vertically instead of horizontally.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode9" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-column-direction"><label for="toggle-column-direction">Show Code</label>

```jsx
<Grid2 container spacing={2} direction="column" sx={{ height: 300 }}>
  <Grid2>
    <Item>Item 1</Item>
  </Grid2>
  <Grid2>
    <Item>Item 2</Item>
  </Grid2>
  <Grid2>
    <Item>Item 3</Item>
  </Grid2>
  <Grid2>
    <Item>Item 4</Item>
  </Grid2>
</Grid2>
```

</div>
</div>
