---
title: Divider Code
component: divider
description: The `Divider` component renders a thin line that separates content within lists, layouts, and sections, providing a subtle way to reinforce visual hierarchy.
slug: code
url: /projects/sistent/components/divider/code/
componentName: divider
pageType: code
type: sistent
sistent:
  group: components
  component: divider
  heading: "Divider"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/divider/
  demos: divider
  baseline: true
---

The Divider component is a thin, subtle line for separating content in your interface.

<a id="Basic-Divider">
  <h2>Basic Divider</h2>
</a>

By default, the Divider renders as a full-width horizontal line.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-divider"><label for="toggle-basic-divider">Show Code</label>

```jsx
<Box sx={{ width: "100%", maxWidth: 360 }}>
  <Divider />
</Box>
```

</div>
</div>

<a id="Variants">
  <h2>Variants</h2>
</a>

The Divider supports three variants: `fullWidth` (default), `inset`, and `middle`.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-divider-variants"><label for="toggle-divider-variants">Show Code</label>

```jsx
<Box sx={{ width: "100%", maxWidth: 360 }}>
  <Divider variant="fullWidth" />
  <Divider variant="inset" />
  <Divider variant="middle" />
</Box>
```

</div>
</div>

<a id="Vertical-Divider">
  <h2>Vertical Divider</h2>
</a>

Use `orientation="vertical"` to render a vertical divider. The `flexItem` prop ensures proper height in flex containers.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-vertical-divider"><label for="toggle-vertical-divider">Show Code</label>

```jsx
<Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
  <span>Left</span>
  <Divider orientation="vertical" flexItem />
  <span>Center</span>
  <Divider orientation="vertical" flexItem />
  <span>Right</span>
</Box>
```

</div>
</div>

<a id="Divider-with-Text">
  <h2>Divider with Text</h2>
</a>

You can render text or other elements within the divider using children. Use `textAlign` to control alignment.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-divider-with-text"><label for="toggle-divider-with-text">Show Code</label>

```jsx
<Box sx={{ width: "100%", maxWidth: 360 }}>
  <Divider>CENTER</Divider>
  <Divider textAlign="left">LEFT</Divider>
  <Divider textAlign="right">RIGHT</Divider>
  <Divider>
    <Chip label="Chip" size="small" />
  </Divider>
</Box>
```

</div>
</div>

<a id="List-Divider">
  <h2>List Divider</h2>
</a>

When using dividers in lists, set `component="li"` to ensure valid HTML structure.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-list-divider"><label for="toggle-list-divider">Show Code</label>

```jsx
<List sx={{ width: "100%", maxWidth: 360 }}>
  <ListItem>
    <ListItemText primary="Inbox" />
  </ListItem>
  <Divider component="li" />
  <ListItem>
    <ListItemText primary="Drafts" />
  </ListItem>
  <Divider component="li" />
  <ListItem>
    <ListItemText primary="Trash" />
  </ListItem>
</List>
```

</div>
</div>

<a id="Section-Separators">
  <h2>Section Separators</h2>
</a>

Use dividers to separate distinct sections in a layout, combined with proper spacing.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode6" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-section-dividers"><label for="toggle-section-dividers">Show Code</label>

```jsx
<Stack spacing={2} sx={{ width: "100%", maxWidth: 360 }}>
  <Box sx={{ p: 2 }}>Section 1</Box>
  <Divider />
  <Box sx={{ p: 2 }}>Section 2</Box>
  <Divider />
  <Box sx={{ p: 2 }}>Section 3</Box>
</Stack>
```

</div>
</div>

<a id="Icon-Grouping">
  <h2>Icon Grouping</h2>
</a>

Use vertical dividers with the `middle` variant to group related actions in toolbars.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode7" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-icon-grouping"><label for="toggle-icon-grouping">Show Code</label>

```jsx
<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
  <Box sx={{ p: 1 }}>Bold</Box>
  <Box sx={{ p: 1 }}>Italic</Box>
  <Divider orientation="vertical" variant="middle" flexItem />
  <Box sx={{ p: 1 }}>Left</Box>
  <Box sx={{ p: 1 }}>Center</Box>
  <Box sx={{ p: 1 }}>Right</Box>
</Box>
```

</div>
</div>
