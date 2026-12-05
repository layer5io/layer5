---
title: Menu Code
component: menu
description: A menu displays a list of contextual actions or choices anchored to a trigger.
slug: code
url: /projects/sistent/components/menu/code/
componentName: menu
pageType: code
type: sistent
sistent:
  group: components
  component: menu
  heading: "Menu"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/menu/
  demos: menu
  baseline: true
---

<a id="Basic Menu">
  <h2>Basic Menu</h2>
</a>

A basic menu requires an anchor element, an open state, and a close handler.

<div class="showcase">
{{< sistent-demo name="InlineCode1" />}}
<div class="show-code"><input type="checkbox" id="toggle-basic-menu"><label for="toggle-basic-menu">Show Code</label>

```jsx
import { useState } from "react";
import { Button, Menu, MenuItem } from "@sistent/sistent";

export const BasicMenuDemo = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  return (
    <>
      <Button variant="contained" label="Open Menu" onClick={handleClick} />
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        disableScrollLock
        marginThreshold={null}
      >
        <MenuItem onClick={handleClose}>Profile</MenuItem>
        <MenuItem onClick={handleClose}>Account</MenuItem>
        <MenuItem onClick={handleClose}>Sign out</MenuItem>
      </Menu>
    </>
  );
};
```

</div>
</div>

<a id="Positioned Menu">
  <h2>Positioned Menu</h2>
</a>

Use <code>anchorOrigin</code> and <code>transformOrigin</code> to control how the menu aligns with its trigger.

<div class="showcase">
{{< sistent-demo name="InlineCode2" />}}
<div class="show-code"><input type="checkbox" id="toggle-positioned-menu"><label for="toggle-positioned-menu">Show Code</label>

```jsx
import { Button, Divider, Menu, MenuItem } from "@sistent/sistent";

<Button variant="outlined" label="Project Actions" onClick={handleClick} />
<Menu
  anchorEl={anchorEl}
  open={open}
  onClose={handleClose}
  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
  transformOrigin={{ vertical: "top", horizontal: "right" }}
  disableScrollLock
  marginThreshold={null}
>
  <MenuItem onClick={handleClose}>Rename</MenuItem>
  <MenuItem onClick={handleClose}>Duplicate</MenuItem>
  <Divider />
  <MenuItem onClick={handleClose}>Archive</MenuItem>
</Menu>
```

</div>
</div>

<a id="MenuItem States">
  <h2>MenuItem States</h2>
</a>

MenuItem supports states like selected and disabled.

<div class="showcase">
{{< sistent-demo name="InlineCode3" />}}
<div class="show-code"><input type="checkbox" id="toggle-menuitem-states"><label for="toggle-menuitem-states">Show Code</label>

```jsx
import { Menu, MenuItem } from "@sistent/sistent";

<Menu
  anchorEl={anchorEl}
  open={open}
  onClose={handleClose}
  disableScrollLock
  marginThreshold={null}
>
  <MenuItem selected onClick={handleClose}>Compact</MenuItem>
  <MenuItem onClick={handleClose}>Comfortable</MenuItem>
  <MenuItem disabled>Custom</MenuItem>
</Menu>
```

</div>
</div>

<a id="MenuList">
  <h2>MenuList</h2>
</a>

MenuList can be used when the menu items are already visible inside another surface.

<div class="showcase">
{{< sistent-demo name="InlineCode4" />}}
<div class="show-code"><input type="checkbox" id="toggle-menulist"><label for="toggle-menulist">Show Code</label>

```jsx
import { MenuItem, MenuList, Paper } from "@sistent/sistent";

<Paper elevation={1} sx={{ width: 220 }}>
  <MenuList>
    <MenuItem selected>Overview</MenuItem>
    <MenuItem>Activity</MenuItem>
    <MenuItem disabled>Settings</MenuItem>
  </MenuList>
</Paper>
```

</div>
</div>
