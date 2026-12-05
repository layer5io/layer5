---
name: "AvatarGroup"
title: AvatarGroup
component: avatar-group
description: The AvatarGroup component is used to visually represent a collection of users or entities in a compact and organized layout. It's ideal for showcasing team members, collaborators, or participants, and is often used in dashboards, cards, and collaborative tools. AvatarGroup handles overlapping, spacing, and overflow logic to ensure clarity even with limited space.
slug: avatar-group
url: /projects/sistent/components/avatar-group/
componentName: avatar-group
pageType: overview
type: sistent
sistent:
  group: components
  component: avatar-group
  name: "AvatarGroup"
  heading: "Avatar Group"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/avatar-group/
  demos: avatar-group
  baseline: true
---

<strong>AvatarGroup</strong> is used to display a collection of user avatars together, typically for showing team members or participants in collaborative features.

<h3>Basic Avatar Group</h3>

The simplest use case: showing multiple avatars grouped horizontally.

<div class="row image-container">
{{< sistent-demo name="InlineOverview1" />}}
</div>

<h3>Limiting Displayed Avatars</h3>

You can limit the number of avatars shown using the `max` prop. Additional avatars are collapsed into a counter (e.g. +2).

<div class="row image-container">
{{< sistent-demo name="InlineOverview2" />}}
</div>

<h3>Custom Spacing</h3>

Customize the gap between avatars using the `spacing` prop.

<div class="row image-container">
{{< sistent-demo name="InlineOverview3" />}}
</div>

<h3>Avatar Variants in Group</h3>

You can combine avatar shape variants like `rounded` and `square` inside the group.

<div class="row image-container">
{{< sistent-demo name="InlineOverview4" />}}
</div>

<h3>Custom Surplus Renderer</h3>

Customize the overflow display using the `renderSurplus` prop for more control over surplus appearance.

<div class="row image-container">
{{< sistent-demo name="InlineOverview5" />}}
</div>
