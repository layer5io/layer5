---
title: Paper Guidance
component: paper
description: The Paper component provides an elevated surface for displaying content. It mimics the behavior of real-world surfaces with shadow effects, supporting Material Design's elevation system.
slug: guidance
url: /projects/sistent/components/paper/guidance/
componentName: paper
pageType: guidance
type: sistent
sistent:
  group: components
  component: paper
  heading: "Paper"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/paper/
  demos: paper
---

<a id="Usage Guidelines">
  <h2>Usage Guidelines</h2>
</a>

When using the Paper component, follow these guidelines to ensure consistency and usability across your designs.

<a id="Elevation Guidelines">
  <h3>Elevation Guidelines</h3>
</a>

<ul>
  <li>Use lower elevations (0-3) for subtle surfaces such as cards and small sections.</li>
  <li>Higher elevations (8-24) are best for modals or key areas that need emphasis.</li>
  <li>Be mindful of the dark mode behavior, where higher elevations result in a lighter background.</li>
</ul>

<a id="Variant Guidelines">
  <h3>Variant Guidelines</h3>
</a>

<ul>
  <li>Use the <code>outlined</code> variant for areas where shadows might feel visually overwhelming.</li>
  <li>Stick to the default elevation variant for core components requiring shadow depth.</li>
</ul>

<a id="Corners Guidelines">
  <h3>Corners Guidelines</h3>
</a>

<ul>
  <li>Rounded corners are more user-friendly and should be preferred unless a strict design requires square corners.</li>
  <li>Use square corners sparingly, mostly for components meant to indicate precision or alignment with grid systems.</li>
</ul>

<a id="Accessibility">
  <h2>Accessibility</h2>
</a>

<ul>
  <li>Make sure elevated surfaces have sufficient contrast with the background.</li>
  <li>Use clear and concise labels or headings for content within Paper components to enhance accessibility.</li>
</ul>
