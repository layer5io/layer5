---
title: Badge Code
component: badge
description: A badge is a small piece of information that is used to convey a specific message or status. It is often used to provide additional context or information about an item, such as a notification count, status indicator, or label.
slug: code
url: /projects/sistent/components/badge/code/
componentName: badge
pageType: code
type: sistent
sistent:
  group: components
  component: badge
  heading: "Badge"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/badge/
  demos: badge
  baseline: true
---

Badges display counts, small information indicators, or status markers that are attached to other interface elements.

<a id="Basic Badge">
  <h2>Basic Badge</h2>
</a>

Examples of badges containing text, primarily using the badgeContent prop.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-badge"><label for="toggle-basic-badge">Show Code</label>

```jsx
<Badge badgeContent={4} color="primary">
  <MailIcon />
</Badge>
```

</div>
</div>

<h3>Dot Badge</h3>
The dot badge shows a small dot indicator without any content.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-dot-badge"><label for="toggle-dot-badge">Show Code</label>

```jsx
<Badge variant="dot" color="secondary">
  <MailIcon />
</Badge>
```

</div>
</div>

<h3>Badge Colors</h3>
Use the color prop to apply theme palette colors to badges.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-badge-colors"><label for="toggle-badge-colors">Show Code</label>

```jsx
<Badge badgeContent={4} color="primary" />
<Badge badgeContent={4} color="secondary" />
<Badge badgeContent={4} color="error" />
<Badge badgeContent={4} color="warning" />
<Badge badgeContent={4} color="success" />
```

</div>
</div>

<a id="Badge Position">
  <h2>Badge Position</h2>
</a>

Use the anchorOrigin prop to change the position of the badge.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-badge-position"><label for="toggle-badge-position">Show Code</label>

```jsx
<Badge 
  badgeContent={4} 
  color="primary"
  anchorOrigin={{
    vertical: 'top',
    horizontal: 'right',
  }}
>
  <MailIcon />
</Badge>
```

</div>
</div>

<a id="Badge with Avatar">
  <h2>Badge with Avatar</h2>
</a>

Badges can be used with avatars to show user status.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-badge-avatar"><label for="toggle-badge-avatar">Show Code</label>

```jsx
<Badge
    overlap="circular"
    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    variant="dot"
    color="success"
  >
    <Avatar>U</Avatar>
  </Badge>
```

</div>
</div>
