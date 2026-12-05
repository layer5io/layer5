---
name: "Link"
title: Link
component: link
description: A link component is a navigational element that directs users to another page or section within an application.
slug: link
url: /projects/sistent/components/link/
componentName: link
pageType: overview
type: sistent
sistent:
  group: components
  component: link
  name: "Link"
  heading: "Link"
  tab: overview
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/link/
  demos: link
  baseline: true
---

Links are essential and integral components of an interface. They are primarily used for navigation, guiding users to the next step in a journey or redirecting them to relevant sections or pages. Links can be paired with other elements to create cohesive designs, enhancing the digital experience by providing smooth transitions and interaction cues.

<a id="Types of Links">
  <h2>Types of Links</h2>
</a>

Links in an interface serve as vital elements for navigation and interaction. Multiple types of links are available to establish hierarchy, provide visual prominence, and enhance flexibility, guiding users towards their goals efficiently. With distinct styling and behaviors, links can help streamline user flows and create a cohesive user experience.

<h3>Simple Links</h3>

Basic anchor links with customizable colors and typography styles that inherit properties from the Typography component. This allows flexibility in styling with options like various text sizes or variants.

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineOverview1" />}}
</div>

<h3>Customized Links</h3>

The links can be customized in the below mentioned way

<h4>1. Color</h4>

<p>Normally the color of Sistent Link is green, but on adding styling properties, You can customize link colors with predefined values such as primary, secondary, error, success, warning, info, or inherit existing text colors like Blue, Red.</p>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineOverview2" />}}
</div>

<h4>2. Underlining</h4>

<p>Also known as ghost buttons, text buttons are mostly just what the name implies; they are buttons without fills or borders which might just have a specific text styling and color to denote different states for easier identification.</p>

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineOverview3" />}}
</div>

<h4>3. Variants</h4>

Links can have various text styles using the different styling property

<div class="row image-container" $Hcenter>
{{< sistent-demo name="InlineOverview4" />}}
</div>

<a id="Security">
  <h2>Security</h2>
</a>

<p>
  When using <code>target="_blank"</code> with links, it's crucial to include <code>rel="noopener"</code> or <code>rel="noreferrer"</code> for security reasons:
</p>

<ul>
  <li><strong>Prevent Access:</strong> <code>rel="noopener"</code> prevents the new page from accessing the <code>window.opener</code> property, securing your original page from potential malicious redirects.</li>
  <li><strong>Avoid Referer Leakage:</strong> <code>rel="noreferrer"</code> not only blocks the new page's access to your original page but also stops the Referer header from being sent, protecting user privacy.</li>
  <li><strong>Security Risk Mitigation:</strong> Using these attributes reduces the risk of phishing attacks and ensures that your site maintains control over its navigation and data.</li>
</ul>

<p>By following these practices, you can enhance the security of your web application and protect your users.</p>

<a id="Optimization">
  <h2>Optimized Rendering of Links Using</h2>
</a>

<p><code>useMemo</code> is a React hook that helps optimize the rendering of link components by memorizing computed values, which prevents unnecessary re-renders.</p>
