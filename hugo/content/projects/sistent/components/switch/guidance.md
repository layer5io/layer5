---
title: Switch Guidance
component: switch
description: The Switch is a toggle component used to instantly turn features on or off. Its binary nature makes it ideal for preferences and settings panels where real-time toggling is expected.
slug: guidance
url: /projects/sistent/components/switch/guidance/
componentName: switch
pageType: guidance
type: sistent
sistent:
  group: components
  component: switch
  heading: "Switch"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/switch/
  demos: switch
  baseline: true
---

<a id="Function">
  <h2>Function</h2>
</a>

<h3>State Representation</h3>
<p>
  A Switch reflects its state visually, using a track and thumb indicator. When toggled, the thumb slides across the track to communicate the new value. This feedback is direct and immediate.
</p>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineGuidance1" />}}
</div>

<h3>State Variants</h3>
<p>
  A Switch can be active, inactive, or disabled. Use the disabled state to communicate unavailable features or settings that require prerequisites.
</p>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineGuidance2" />}}
</div>

<a id="Labeling">
  <h2>Labeling</h2>
</a>

<p>
  Every Switch should be paired with a visible label. Use <code>FormControlLabel</code> to visually bind labels to toggles for clarity and context.
</p>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineGuidance3" />}}
</div>

<h3>Label Placement</h3>
<p>
  Labels can be placed beside the Switch horizontally. For forms or settings pages, maintaining vertical spacing with consistent margins is recommended to improve readability and alignment.
</p>

<a id="Sizing">
  <h2>Sizing</h2>
</a>

<p>
  The default Switch size is medium, which fits most use cases. Use <code>size="small"</code> when you have limited space or need to place toggles inside compact UI elements like tables, cards, or toolbars.
</p>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineGuidance4" />}}
</div>
