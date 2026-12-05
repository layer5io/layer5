---
name: "ClickAwayListener"
title: ClickAwayListener
component: click-away-listener
description: ClickAwayListener detects clicks outside a wrapped element and helps close menus, popovers, and transient UI safely.
slug: click-away-listener
url: /projects/sistent/components/click-away-listener/
componentName: click-away-listener
pageType: overview
type: sistent
sistent:
  group: components
  component: click-away-listener
  name: "ClickAwayListener"
  heading: "Click Away Listener"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/click-away-listener/
  demos: click-away-listener
  baseline: true
---

ClickAwayListener provides an easy way to respond when users interact outside a target element. It is especially useful for closing dropdowns, menus, popovers, and other transient UI when the user's focus moves away.

<a id="How it works">
  <h2>How it works</h2>
</a>

The component wraps any child element and tracks pointer events outside that child. When an outside click or touch occurs, it calls the provided `onClickAway` handler so your application can update state and close the active UI.

<a id="Usage">
  <h2>Usage</h2>
</a>

This component is most effective when paired with stateful UI elements such as dropdowns, menu panels, or context menus. It ensures users can dismiss those elements by clicking anywhere outside the active area.

<div class="row image-container">
{{< sistent-demo name="InlineOverview1" />}}
</div>
