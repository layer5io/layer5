---
title: Link Code
component: link
description:
slug: code
url: /projects/sistent/components/link/code/
componentName: link
pageType: code
type: sistent
sistent:
  group: components
  component: link
  heading: "Link"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/link/
  demos: link
  baseline: true
---

Links are fundamental components in web navigation, allowing users to move between different pages or resources. Their design and implementation are crucial for creating a seamless browsing experience.

<a id="Simple Link">
  <h2>Simple Link</h2>
</a>

The link can be presented in a simple format, primarily as underlined text that serves as a gateway to navigate users to other pages or resources, without any prominent styling or buttons attached to it.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-simple-link"><label for="toggle-simple-link">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Link
    href="Your Link"
    style={{
      textDecoration: "none",
      padding: "6px",
      marginLeft: "10px",
    }}
  >
    Simple Link
  </Link>
</SistentThemeProvider>
```

</div>
</div>

<a id="Customized Links">
  <h2>Customized Links</h2>
</a>

Customized Links enhance user experience by adapting their design and behavior to match the app's theme. They can include personalized styles, hover effects, or icons, ensuring both visual consistency and improved usability across the website.

<h3>Colored Link</h3>

Colored Links can help draw attention to key areas of a page. They are styled with custom colors to stand out and indicate their importance, enhancing navigation and usability.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-Colored-link"><label for="toggle-Colored-link">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Link href="Your Path"
    style={{
      textDecoration: "none",
      color: "blue",
      padding: "6px",
      marginLeft: "10px",
    }}
  >
    Colored Link
  </Link>
</SistentThemeProvider>
```

</div>
</div>

<h3>Underlined Link</h3>

Underlined Links, often referred to as ghost buttons, are styled primarily with text without any fills or borders. They utilize specific text styling and color to signify different states, making them easily identifiable and enhancing user navigation.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-underlined-link"><label for="toggle-underlined-link">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Link
    href="Your Path"
    style={{
      textDecoration: "underline",
      padding: "6px",
      marginLeft: "10px",
    }}
  >
    Underlined Link
  </Link>
</SistentThemeProvider>
```

</div>
</div>

<h3>Customized Link</h3>

Customized Links allow for distinct text styles and presentations that can enhance the user experience. By leveraging different styling properties, these links can be tailored to fit the design aesthetics of your application while maintaining functionality.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-customized-link"><label for="toggle-customized-link">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Link
    href="Your Path"
    style={{
      textDecoration: "none",
      color: "blue",
      fontWeight: "bold",
      fontSize: "16px",
      padding: "6px",
      marginLeft: "10px",
      borderBottom: "2px dashed blue",
    }}
  >
    Customized Link
  </Link>
</SistentThemeProvider>
```

</div>
</div>

<a id="Security Considerations">
  <h2>Security Considerations</h2>
</a>

When utilizing links we should use them with the `target="_blank"` attribute, it's essential to implement `rel="noopener"` or `rel="noreferrer"` to enhance security and user privacy.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-secure_links"><label for="toggle-secure_links">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Link
    href="https://your-link.com"
    target="_blank"
    rel="noopener noreferrer"
    style={{
      textDecoration: "underline",
      padding: "6px",
      marginLeft: "10px",
    }}
  >
    Visit Secure Link
  </Link>
</SistentThemeProvider>
```

</div>
</div>
