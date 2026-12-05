---
title: AvatarGroup Code
component: avatar-group
description: Below are practical implementation examples of theAvatarGroup component, showcasing different configurations such as max user limit, spacing, variant styling, and accessibility-friendly usage. These examples are designed to help you apply AvatarGroup effectively across team or user-related interfaces.

slug: code
url: /projects/sistent/components/avatar-group/code/
componentName: avatar-group
pageType: code
type: sistent
sistent:
  group: components
  component: avatar-group
  heading: "Avatar Group"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/avatar-group/
  demos: avatar-group
  baseline: true
---

The AvatarGroup component helps visually group multiple avatars in a compact and meaningful layout, often representing users in a shared context.

<h3>AvatarGroup Implementation Variants</h3>

<h4>Basic AvatarGroup</h4>
Display a horizontal group of avatars with default overlap.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-group"><label for="toggle-basic-group">Show Code</label>

```jsx
<AvatarGroup>
  <Avatar src="/user1.jpg" alt="User 1" />
  <Avatar src="/user2.jpg" alt="User 2" />
  <Avatar src="/user3.jpg" alt="User 3" />
</AvatarGroup>
```

</div>
</div>

<h4>Max Avatars</h4>
Limit the number of visible avatars using the `max` prop.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-max-group"><label for="toggle-max-group">Show Code</label>

```jsx
<AvatarGroup max={3}>
  <Avatar src="/user1.jpg" />
  <Avatar src="/user2.jpg" />
  <Avatar src="/user3.jpg" />
  <Avatar src="/user4.jpg" />
</AvatarGroup>
```

</div>
</div>

<h4>Custom Spacing</h4>
Control the spacing between avatars.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-spacing-group"><label for="toggle-spacing-group">Show Code</label>

```jsx
<AvatarGroup spacing="medium">
  <Avatar src="/user1.jpg" />
  <Avatar src="/user2.jpg" />
  <Avatar src="/user3.jpg" />
</AvatarGroup>
```

</div>
</div>

<h4>Shape Variants</h4>
Mix avatar shape variants like square and rounded.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-variant-group"><label for="toggle-variant-group">Show Code</label>

```jsx
<AvatarGroup>
  <Avatar variant="rounded" src="/user1.jpg" />
  <Avatar variant="square" src="/user2.jpg" />
  <Avatar src="/user3.jpg" />
</AvatarGroup>
```

</div>
</div>

<h4>Total Avatars</h4>
You can indicate the total number of avatars using the `total` prop, even if not all are rendered.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-total-avatars"><label for="toggle-total-avatars">Show Code</label>

```jsx
<AvatarGroup total={7}>
  <Avatar src="/user1.jpg" />
  <Avatar src="/user2.jpg" />
  <Avatar src="/user3.jpg" />
</AvatarGroup>
```

</div>
</div>

<h4>Custom Surplus Renderer</h4>
Customize the overflow display using the `renderSurplus` prop for more control over surplus appearance.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode6" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-custom-surplus"><label for="toggle-custom-surplus">Show Code</label>

```jsx
<AvatarGroup
  max={2}
  renderSurplus={(surplus) => (
    <Avatar sx={{ bgcolor: 'secondary.main' }}>{`+${surplus} more`}</Avatar>
  )}
>
  <Avatar src="/user1.jpg" />
  <Avatar src="/user2.jpg" />
  <Avatar src="/user3.jpg" />
  <Avatar src="/user4.jpg" />
</AvatarGroup>
```

</div>
</div>
