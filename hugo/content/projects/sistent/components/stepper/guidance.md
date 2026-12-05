---
title: Stepper Guidance
component: stepper
description: This guide provides comprehensive information on when and how to use steppers effectively in your applications.
slug: guidance
url: /projects/sistent/components/stepper/guidance/
componentName: stepper
pageType: guidance
type: sistent
sistent:
  group: components
  component: stepper
  heading: "Stepper"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/stepper/
  demos: stepper
  baseline: true
---

<a id="basic-stepper">
  <h2>Basic Stepper Example</h2>
</a>

Simple 3-step workflow perfect for getting started with steppers. Ideal for linear processes.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance1" />}}
</div>
</div>

<a id="how-to-use">
  <h2>How to Use</h2>
</a>

Step-by-step guide to implement steppers in application.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineGuidance2" />}}
</div>
</div>

<a id="best-practices">
  <h2>Best Practices</h2>
</a>
<br/>
<h3>Step Design</h3>
<ul>
  <li>Keep step labels short and descriptive (1-3 words)</li>
  <li>Use meaningful icons that relate to step content</li>
  <li>Limit to 3-7 steps maximum for better usability</li>
  <li>Group related tasks into single steps</li>
</ul>

<h3>Navigation</h3>
<ul>
  <li>Always provide a "Back" button (except on first step)</li>
  <li>Disable "Next" until current step is valid</li>
  <li>Use clear action labels: "Continue", "Next", "Finish"</li>
  <li>Show progress indicator (current step / total steps)</li>
</ul>

<h3>User Experience</h3>
<ul>
  <li>Validate input before allowing progression</li>
  <li>Save progress automatically when possible</li>
  <li>Provide clear error messages with solutions</li>
  <li>Allow users to edit previous steps</li>
  <li>Show completion status for each step</li>
</ul>
