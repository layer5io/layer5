---
title: Dialog Code
component: dialog
description: Dialog components provide modal windows that focus user attention on specific tasks or information. They overlay the main content and require user interaction before returning to the underlying interface.
slug: code
url: /projects/sistent/components/dialog/code/
componentName: dialog
pageType: code
type: sistent
sistent:
  group: components
  component: dialog
  heading: "Dialog"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/dialog/
  demos: dialog
  baseline: true
---

The `Dialog` component is essential for creating focused user experiences that require immediate attention. It provides a controlled way to present forms, confirmations, and detailed information without navigating away from the current context.

<a id="Basic Dialog">
  <h2>Basic Dialog</h2>
</a>

A simple modal dialog with title, content, and action buttons. This is the most common pattern for confirmations and simple interactions.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-dialog-basic"><label for="toggle-dialog-basic">Show Code</label>

```jsx
const [open, setOpen] = useState(false);

const handleOpen = () => setOpen(true);
const handleClose = () => setOpen(false);

<Button onClick={handleOpen}>Open Dialog</Button>
<Dialog open={open} onClose={handleClose}>
  <DialogTitle>Confirm Action</DialogTitle>
  <DialogContent>
    Do you want to proceed with this action?
  </DialogContent>
  <DialogActions>
    <Button onClick={handleClose}>Cancel</Button>
    <Button color="primary" onClick={handleClose}>
      Confirm
    </Button>
  </DialogActions>
</Dialog>
```

</div>
</div>

<a id="Full Screen Dialog">
  <h2>Full-Screen Dialog</h2>
</a>

Full-screen dialogs are useful for complex forms or when you need the user's complete attention. They take up the entire viewport and are ideal for mobile devices.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-dialog-fullscreen"><label for="toggle-dialog-fullscreen">Show Code</label>

```jsx
const [openFull, setOpenFull] = useState(false);

<Button onClick={() => setOpenFull(true)}>
  Open Full-Screen Dialog
</Button>
<Dialog
  open={openFull}
  onClose={() => setOpenFull(false)}
  fullScreen
  maxWidth="lg"
>
  <DialogTitle>Full-Screen Dialog</DialogTitle>
  <DialogContent>
    <p>
      This dialog stretches to full screen. Use it when the
      user's full attention is needed.
    </p>
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setOpenFull(false)}>Cancel</Button>
    <Button color="primary" onClick={() => setOpenFull(false)}>
      Save
    </Button>
  </DialogActions>
</Dialog>
```

</div>
</div>

<a id="Form Dialog">
  <h2>Dialog with Form</h2>
</a>

Dialogs can contain forms for collecting user input. This pattern is common for creating, editing, or subscribing workflows that don't require a full page.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-dialog-form"><label for="toggle-dialog-form">Show Code</label>

```jsx
const [openForm, setOpenForm] = useState(false);

<Button onClick={() => setOpenForm(true)}>
  Open Form Dialog
</Button>
<Dialog open={openForm} onClose={() => setOpenForm(false)}>
  <DialogTitle>Subscribe</DialogTitle>
  <DialogContent>
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <Input
        label="Email Address"
        type="email"
        placeholder="you@example.com"
        required
      />
      <Input
        label="Name"
        type="text"
        placeholder="John Doe"
        required
      />
    </div>
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setOpenForm(false)}>Cancel</Button>
    <Button color="primary" onClick={() => setOpenForm(false)}>
      Subscribe
    </Button>
  </DialogActions>
</Dialog>
```

</div>
</div>
