---
title: Toolbar Code
component: toolbar
description: Toolbars provide quick access to commonly used actions grouped logically in a horizontal or vertical container.
slug: code
url: /projects/sistent/components/toolbar/code/
componentName: toolbar
pageType: code
type: sistent
sistent:
  group: components
  component: toolbar
  heading: "Toolbar"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/toolbar/
  demos: toolbar
  baseline: true
---

The following examples demonstrate how to implement various toolbar configurations in your application.

<a id="Basic Toolbar">
  <h2>Basic Toolbar</h2>
</a>
<p>
  The basic toolbar contains a set of buttons that represent key actions. Each button can perform a specific task when clicked.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-toolbar-basic"><label for="toggle-toolbar-basic">Show Code</label>

```jsx
<SistentThemeProvider>
  <Toolbar>
    <Button>Home</Button>
    <Button>Profile</Button>
    <Button>Settings</Button>
  </Toolbar>
</SistentThemeProvider>
```

</div>
</div>

<a id="Fixed Toolbar">
  <h2>Fixed Toolbar</h2>
</a>
<p>Fixed toolbars remain visible when scrolling and provide persistent access to navigation. Use the <code>fixed</code> prop to create a toolbar that stays in place during scrolling.</p>

<div class="showcase">
{{< sistent-demo name="InlineCode2" />}}
<div class="show-code"><input type="checkbox" id="toggle-toolbar-fixed"><label for="toggle-toolbar-fixed">Show Code</label>

```jsx
<SistentThemeProvider>
  <Toolbar fixed>
    <Button><ArrowBackIcon /></Button>
    <Button><ArrowForwardIcon /></Button>
    <Button><RefreshIcon /></Button>
  </Toolbar>
  /* Further content goes here. */
</SistentThemeProvider>
```

</div>
</div>

<a id="Dense Toolbar">
  <h2>Dense Toolbar</h2>
</a>
<p>Dense toolbars are more compact, saving vertical space. Use the <code>variant="dense"</code> prop to create a more compact toolbar.</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-toolbar-dense"><label for="toggle-toolbar-dense">Show Code</label>

```jsx
<SistentThemeProvider>
  <Toolbar variant="dense">
    <Button><HomeIcon /></Button>
    <Button><SearchIcon /></Button>
    <Button><SettingsIcon /></Button>
  </Toolbar>
</SistentThemeProvider>
```

</div>
</div>
