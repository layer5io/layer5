---
title: Container Code
component: container
description: 
slug: code
url: /projects/sistent/components/container/code/
componentName: container
pageType: code
type: sistent
sistent:
  group: components
  component: container
  heading: "Container"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/container/
  demos: container
  baseline: true
---

The Container component is an essential building block for creating layouts. Its ability to center content, provide fluid and fixed widths, and adapt responsively to different screen sizes makes it an invaluable tool for developers. By using the Container effectively, you can ensure that your application maintains a clean and organized appearance while enhancing the user experience.

<a id="Fluid Container">
  <h2>Fluid Container Example</h2>
</a>

By default, the Container is fluid, meaning it adjusts its width based on the viewport size. You can control its maximum width by utilizing the maxWidth prop.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-container-fluid-sm"><label for="toggle-container-fluid-sm">Show Code</label>

```jsx
<Container maxWidth="sm">
  <Box sx={{ bgcolor: '#cfe8fc', height: '50vh' }} />
</Container>
```

</div>
</div>

<div>
  <h4>maxWidth Prop Values</h4>
  <p>
    The maxWidth prop accepts several predefined values, each corresponding to specific breakpoints. Here are the available options:
  </p>
  <ul>
    <li>
      <strong>"xs"</strong>: This sets the maximum width to the extra-small breakpoint (0px to 600px). The container will not exceed this width, providing a compact layout suitable for mobile devices.
    </li>
    <li>
      <strong>"sm"</strong>: The small breakpoint (600px to 960px) ensures that the container expands up to a width of 600px, making it a good choice for tablets and smaller desktops.
    </li>
    <li>
      <strong>"md"</strong>: This option sets the maximum width to the medium breakpoint (960px to 1280px). It is useful for standard desktop views while still accommodating smaller devices.
    </li>
    <li>
      <strong>"lg"</strong>: The large breakpoint (1280px to 1920px) allows the container to grow larger, up to 1280px, ideal for wide-screen displays and detailed layouts.
    </li>
    <li>
      <strong>"xl"</strong>: This sets the maximum width to the extra-large breakpoint (1920px and above). It's particularly beneficial for high-resolution screens where more content can be displayed without feeling cramped.
    </li>
    <li>
      <strong>false</strong>: If set to false, the container will have no maximum width constraint, allowing it to stretch the full width of its parent element.
    </li>
  </ul>
</div>

<div>
<h4>Another Example with<strong>maxWidth = "md"</strong></h4>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-container-fluid-md"><label for="toggle-container-fluid-md">Show Code</label>

```jsx
<Container maxWidth="md">
  <Box sx={{ bgcolor: '#cfe8fc', height: '50vh' }} />
</Container>
```

</div>
</div>
</div>

<a id="Fixed Container">
  <h2>Fixed Container Example</h2>
</a>

If you prefer a fixed width, you can use the fixed prop. This aligns the container's max-width with the minimum width of the current breakpoint, ensuring that your layout remains consistent across different screen sizes.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-container-fixed"><label for="toggle-container-fixed">Show Code</label>

```jsx
<Container fixed>
  <Box sx={{ bgcolor: '#cfe8fc', height: '50vh' }} />
</Container>
```

</div>
</div>

<a id="Nested Container">
  <h2>Nested Container Example</h2>
  <p>
    A small section on nesting containers, emphasizing best practices.
  </p>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-nested-container-fluid"><label for="toggle-nested-container-fluid">Show Code</label>

```jsx
<Container>
  <Container maxWidth="sm">
    <Box sx={{ bgcolor: "#cfe8fc", height: "50vh" }}>
    </Box>
  </Container>
</Container>
```

</div>
</div>
