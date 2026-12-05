---
name: "RadioGroup"
title: RadioGroup
component: radiogroup
description: The RadioGroup component allows users to select one option from a set of mutually exclusive choices. It ensures accessibility and consistency within the Sistent design system.
slug: radiogroup
url: /projects/sistent/components/radiogroup/
componentName: radiogroup
pageType: overview
type: sistent
sistent:
  group: components
  component: radiogroup
  name: "RadioGroup"
  heading: "Radiogroup"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/radiogroup/
  demos: radiogroup
  baseline: true
---

The RadioGroup component in React is used to present a set of mutually exclusive options, where only one option can be selected at a time. It is commonly used in forms and settings.

<a id="Usage"><h2>How to use</h2></a>
<p>The examples below demonstrate different ways to use the RadioGroup component.</p>

<h3>Basic RadioGroup</h3>
<p>Select one option from a simple vertical list.</p>
{{< sistent-demo name="InlineOverview1" />}}

<h3>Disabled Options</h3>
<p>One of the options is disabled and cannot be selected.</p>
{{< sistent-demo name="InlineOverview2" />}}

<h3>Row Layout</h3>
<p>Options are displayed in a horizontal row.</p>
{{< sistent-demo name="InlineOverview3" />}}

<h3>Label Placement</h3>
<p>You can change the placement of the label with the <code>labelPlacement</code> prop.</p>
{{< sistent-demo name="InlineOverview4" />}}
