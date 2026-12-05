---
title: Card Code
component: card
description: A card is a contained surface that groups related information and actions about a single subject, making content easy to scan and interact with.
slug: code
url: /projects/sistent/components/card/code/
componentName: card
pageType: code
type: sistent
sistent:
  group: components
  component: card
  heading: "Card"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/card/
  demos: card
  baseline: true
---

The Card component wraps MUI's Card and works with Sistent's theming out of the box. Here are the most common usage patterns.

<a id="Basic Card">
  <h2>Basic Card</h2>
</a>

A basic card with some content inside. By default it uses the elevated style with a subtle shadow.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-card"><label for="toggle-basic-card">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Card style={{ width: 300, padding: "16px" }}>
    Simple card content
  </Card>
</SistentThemeProvider>
```

</div>
</div>

<a id="Outlined Card">
  <h2>Outlined Card</h2>
</a>

Use `variant="outlined"` to get a card with a border instead of a shadow. Useful when the background is already elevated or when you want a lighter visual style.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-outlined-card"><label for="toggle-outlined-card">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Card variant="outlined" style={{ width: 300, padding: "16px" }}>
    Outlined card content
  </Card>
</SistentThemeProvider>
```

</div>
</div>

<a id="Elevation">
  <h2>Elevation</h2>
</a>

The `elevation` prop controls shadow depth. Values go from 0 (flat) to 24 (maximum depth). Most cards in practice sit between 1 and 8.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-card-elevation"><label for="toggle-card-elevation">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Card elevation={1} style={{ padding: "16px" }}>Elevation 1</Card>
  <Card elevation={4} style={{ padding: "16px" }}>Elevation 4</Card>
  <Card elevation={8} style={{ padding: "16px" }}>Elevation 8</Card>
</SistentThemeProvider>
```

</div>
</div>

<a id="Square Corners">
  <h2>Square Corners</h2>
</a>

Cards have rounded corners by default. Set `square` to `true` to remove the rounding for a more geometric look.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-card-corners"><label for="toggle-card-corners">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Card style={{ width: 200, padding: "16px" }}>Rounded</Card>
  <Card square style={{ width: 200, padding: "16px" }}>Square</Card>
</SistentThemeProvider>
```

</div>
</div>

<a id="Clickable Card">
  <h2>Clickable Card</h2>
</a>

To make the entire card interactive, add an `onClick` handler and update the cursor style. This pattern is common in grid layouts where each card is a navigation target.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-clickable-card"><label for="toggle-clickable-card">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Card
    style={{ width: 300, padding: "16px", cursor: "pointer" }}
    onClick={() => console.log("Card clicked")}
  >
    Click anywhere on this card
  </Card>
</SistentThemeProvider>
```

</div>
</div>

<a id="Card with Header and Actions">
  <h2>Card with Header and Actions</h2>
</a>

A common real-world pattern — a card with a title, a short description, and action buttons at the bottom.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode6" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-card-with-actions"><label for="toggle-card-with-actions">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Card style={{ width: 300 }}>
    <div style={{ padding: "16px" }}>
      <h3 style={{ margin: "0 0 8px" }}>Card Title</h3>
      <p style={{ margin: 0, color: "gray" }}>
        A short description about what this card represents.
      </p>
    </div>
    <div style={{ padding: "8px 16px 16px", display: "flex", gap: "8px" }}>
      <Button variant="contained" size="small">Action</Button>
      <Button variant="outlined" size="small">Cancel</Button>
    </div>
  </Card>
</SistentThemeProvider>
```

</div>
</div>
