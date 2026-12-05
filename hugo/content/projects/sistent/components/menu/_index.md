---
name: "Menu"
title: Menu
component: menu
description: A menu displays a list of contextual actions or choices anchored to a trigger.
slug: menu
url: /projects/sistent/components/menu/
componentName: menu
pageType: overview
type: sistent
sistent:
  group: components
  component: menu
  name: "Menu"
  heading: "Menu"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/menu/
  demos: menu
  baseline: true
---

The Menu component presents a short list of choices after a user activates a trigger. Menus are useful for contextual actions, account controls, navigation shortcuts, and overflow actions that should not occupy permanent space in the interface.

<a id="Types">
  <h2>Types</h2>
</a>

<h3>Basic Menu</h3>

A basic menu is anchored to a trigger and closes when the user selects an item or clicks away.

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineOverview1" />}}
</div>

<h3>Positioned Menu</h3>

Use origin props to align a menu with the trigger. This is useful for action menus in toolbars, tables, and compact panels.

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineOverview2" />}}
</div>

<h3>MenuList</h3>

MenuList provides the list structure and keyboard behavior for menu items. It can be used inside Menu or inside another surface when the list is already visible.

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineOverview3" />}}
</div>

<a id="Related Components">
  <h2>Related Components</h2>
</a>

<h3>Menu</h3>

Menu controls the popover surface, anchor, open state, and close behavior.

<h3>MenuItem</h3>

MenuItem represents a selectable action or destination. It supports states such as disabled and selected.

<h3>MenuList</h3>

MenuList groups MenuItem elements and provides accessible list semantics for keyboard navigation.
