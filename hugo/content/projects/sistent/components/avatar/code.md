---
title: Avatar Code
component: avatar
description: Below are code examples demonstrating different ways to use the Avatar component—including image-based avatars, initials, icons, sizing variations, and custom styling. These implementations showcase the flexibility and adaptability of the component across various interface needs.

slug: code
url: /projects/sistent/components/avatar/code/
componentName: avatar
pageType: code
type: sistent
sistent:
  group: components
  component: avatar
  heading: "Avatar"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/avatar/
  demos: avatar
  baseline: true
---

The Avatar component offers a flexible visual representation of users or entities, supporting profile images, initials, icons, and customizable styles.

<h3>Avatar Implementation Variants</h3>

<h4>Image Avatar</h4>
Display user profile images.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-image-avatar"><label for="toggle-image-avatar">Show Code</label>

```jsx
<Avatar src="/path/to/user-image.jpg" alt="User Name" />
```

</div>
</div>

<h4>Initials Avatar</h4>
Use initials when an image is unavailable.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-initials-avatar"><label for="toggle-initials-avatar">Show Code</label>

```jsx
<Avatar>JD</Avatar>
```

</div>
</div>

<h4>Icon Avatar</h4>
Use icons for generic representation.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-icon-avatar"><label for="toggle-icon-avatar">Show Code</label>

```jsx
<Avatar><UserIcon /></Avatar>
```

</div>
</div>

<h4>Sized Avatars</h4>
Adjust avatar sizes to fit various contexts.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-sized-avatar"><label for="toggle-sized-avatar">Show Code</label>

```jsx
<>
  <Avatar size="small" />
  <Avatar size="medium" />
  <Avatar size="large" />
</>
```

</div>
</div>

<h4>Custom Styling</h4>
Apply custom styles using the sx prop.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-custom-avatar"><label for="toggle-custom-avatar">Show Code</label>

```jsx
<Avatar
  sx={{
    border: '1px solid',
    boxShadow: 2,
  }}
>S</Avatar>
```

</div>
</div>
