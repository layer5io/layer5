---
title: Popper Guidance
component: popper
description: The Popper component provides a mechanism for positioning content dynamically relative to a reference element. It is commonly used for tooltips, dropdowns, and modals, enhancing the user experience by presenting contextual information without overcrowding the interface.
slug: guidance
url: /projects/sistent/components/popper/guidance/
componentName: popper
pageType: guidance
type: sistent
sistent:
  group: components
  component: popper
  heading: "Popper"
  tab: guidance
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/popper/
  demos: popper
  baseline: true
---

The Popper component provides a mechanism for positioning content dynamically relative to a reference element. It is commonly used for tooltips, dropdowns, and modals, enhancing the user experience by presenting contextual information without overcrowding the interface.

Proper usage of the Popper component can greatly enhance user experience by providing relevant contextual information at the right time. Below are some guidelines to ensure effective implementation.

<a id="Positioning">
  <h3>Positioning</h3>
</a>

The positioning of the Popper is critical for usability. Use the `placement` prop to control where the Popper appears relative to its anchor element. Options include:

<ul>
  <li>top</li>
  <li>bottom</li>
  <li>left</li>
  <li>right</li>
  <li>top-start</li>
  <li>top-end</li>
  <li>bottom-start</li>
  <li>bottom-end</li>
  <li>left-start</li>
  <li>left-end</li>
  <li>right-start</li>
  <li>right-end</li>
</ul>

Choosing the right position helps to prevent overlap with other interface elements and improves readability.

<a id="Styling">
  <h3>Styling</h3>
</a>

The Popper component inherits styles from the Sistent theme. You can customize the appearance by applying styles to the content inside the Popper. For instance:

{{< sistent-demo name="PopperGuidanceDemo" />}}

Ensure that the styling aligns with your application's theme for a cohesive look and feel.

<a id="Accessibility">
  <h3>Accessibility</h3>
</a>

It's important to ensure that the Popper component is accessible to all users. Here are some key considerations:

<ul>
  <li>Use appropriate <code>aria-</code> attributes to enhance screen reader compatibility, such as <code>aria-describedby</code> for tooltips.</li>
  <li>Ensure that the Popper is keyboard navigable, allowing users to open/close it using keyboard shortcuts.</li>
  <li>Provide sufficient contrast for the text and background colors to improve readability.</li>
</ul>

<a id="Performance">
  <h3>Performance Tips</h3>
</a>

When using the Popper component, consider the following to optimize performance:

<ul>
  <li>Avoid excessive rendering by controlling when the Popper is opened. Use state management effectively to minimize unnecessary re-renders.</li>
  <li>For complex popper content, consider lazy loading non-critical elements to improve initial load times.</li>
</ul>
