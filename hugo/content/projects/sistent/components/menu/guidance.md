---
title: Menu Guidance
component: menu
description: A menu displays a list of contextual actions or choices anchored to a trigger.
slug: guidance
url: /projects/sistent/components/menu/guidance/
componentName: menu
pageType: guidance
type: sistent
sistent:
  group: components
  component: menu
  heading: "Menu"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/menu/
  demos: menu
  baseline: true
---

Menus should expose a focused set of actions. Keep them short, predictable, and tied to the element that opened them.

<a id="Usage">
  <h2>Usage</h2>
</a>

<h3>Contextual Actions</h3>

Use menus for actions that relate to the current page, selected item, or nearby control.

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineGuidance1" />}}
</div>

<h3>Selection States</h3>

Use selected items to show the current choice and disabled items for unavailable options. Avoid hiding unavailable options when their presence helps explain the interface.

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineGuidance2" />}}
</div>

<a id="Content">
  <h2>Content</h2>
</a>

<h3>Labels</h3>

Menu item labels should be concise and action-oriented. Start with a verb for commands, such as Edit, Share, or Delete.

<h3>Grouping</h3>

Group related actions with dividers. Keep destructive actions visually separated and place them after common actions.

<h3>Length</h3>

Keep menus short enough to scan quickly. If the list grows long or needs filtering, use a fuller selection pattern instead of a menu.

<a id="Behavior">
  <h2>Behavior</h2>
</a>

<ul>
<li>Open the menu from a clear trigger and anchor it to that trigger.</li>
<li>Close the menu after an item is selected or when focus moves away.</li>
<li>
Use
<code>disableScrollLock</code>
and
<code>
{{< sistent-demo name="InlineGuidance3" />}}
</code>
in these docs so opened menus stay aligned during page scrolling.
</li>
<li>Keep keyboard navigation intact by using MenuItem inside Menu or MenuList.</li>
</ul>
