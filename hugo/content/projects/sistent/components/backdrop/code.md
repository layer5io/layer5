---
title: Backdrop Code
component: backdrop
description: 
slug: code
url: /projects/sistent/components/backdrop/code/
componentName: backdrop
pageType: code
type: sistent
sistent:
  group: components
  component: backdrop
  heading: "Backdrop"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/backdrop/
  demos: backdrop
  baseline: true
---

The Backdrop component overlays a dimmed background across the screen to direct focus to specific content in the foreground, like loading indicators, modals, or dialogs. It visually signals that the background content is temporarily inaccessible. The Backdrop can be closed when clicked, depending on the close action set in its props.

<a id="Backdrop">
  <h2>Backdrop Example</h2>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-backdrop-code"><label for="toggle-backdrop-code">Show Code</label>

```jsx
import { Backdrop, Button, CircularProgress } from "@sistent/sistent";

// declare states and functions to handle open and close operation
/*
const [open, setOpen] = React.useState(false);
const handleClose = () => setOpen(false);
const handleOpen = () => setOpen(true);
*/
<div>
  <Button onClick={handleOpen}>Show backdrop</Button>
  <Backdrop
    sx={(theme) => ({
      color: "#fff",
      zIndex: theme.zIndex.drawer + 1,
    })}
    open={open}
    onClick={handleClose}
  >
    <CircularProgress color="inherit" />
  </Backdrop>
</div>
```

</div>
</div>
