---
title: Drawer Code
component: drawer
description: Code examples demonstrating different drawer variants and use cases.
slug: code
url: /projects/sistent/components/drawer/code/
componentName: drawer
pageType: code
type: sistent
sistent:
  group: components
  component: drawer
  heading: "Drawer"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/drawer/
  demos: drawer
  baseline: true
---

Code examples demonstrating different drawer variants and use cases.

<a id="Temporary Drawer">
  <h2>Temporary Drawer</h2>
</a>

Opens on top of content, closes when clicking outside or selecting an item.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-drawer-temporary"><label for="toggle-drawer-temporary">Show Code</label>

```jsx
<Button onClick={() => setOpen(true)} variant="contained" label="Open drawer" />
<Drawer open={open} onClose={() => setOpen(false)}>
  <Box sx={{ width: 250 }} role="presentation" onClick={() => setOpen(false)}>
    <List>
      {['Inbox', 'Starred', 'Send email', 'Drafts'].map((text) => (
        <ListItem key={text}>
          <Typography>{text}</Typography>
        </ListItem>
      ))}
    </List>
    <Divider />
    <List>
      {['All mail', 'Trash', 'Spam'].map((text) => (
        <ListItem key={text}>
          <Typography>{text}</Typography>
        </ListItem>
      ))}
    </List>
  </Box>
</Drawer>
```

</div>
</div>

<a id="Anchor Positions">
  <h2>Anchor Positions</h2>
</a>

Drawers can slide in from any edge: left, right, top, or bottom.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-drawer-anchors"><label for="toggle-drawer-anchors">Show Code</label>

```jsx
{['left', 'right', 'top', 'bottom'].map((anchor) => (
  <React.Fragment key={anchor}>
    <Button 
      onClick={() => setState({ ...state, [anchor]: true })} 
      variant="contained" 
      label={anchor} 
    />
    <Drawer
      anchor={anchor}
      open={state[anchor]}
      onClose={() => setState({ ...state, [anchor]: false })}
    >
      <Box
        sx={{ width: anchor === 'top' || anchor === 'bottom' ? 'auto' : 250 }}
        role="presentation"
        onClick={() => setState({ ...state, [anchor]: false })}
      >
        {/* Drawer Content */}
      </Box>
    </Drawer>
  </React.Fragment>
))}
```

</div>
</div>

<a id="Persistent Drawer">
  <h2>Persistent Drawer</h2>
</a>

Sits alongside content, can be toggled open/closed, and maintains state.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-drawer-persistent"><label for="toggle-drawer-persistent">Show Code</label>

```jsx
<Box sx={{ display: 'flex' }}>
  <Button
    onClick={() => setOpen(!open)}
    variant="contained"
    label={open ? 'Close' : 'Open'}
  />
  <Drawer
    variant="persistent"
    anchor="left"
    open={open}
  >
    <Box sx={{ width: 240, p: 2 }}>
      <List>
        {['Inbox', 'Starred', 'Send email'].map((text) => (
          <ListItem key={text}>
            <Typography>{text}</Typography>
          </ListItem>
        ))}
      </List>
    </Box>
  </Drawer>
  <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
    <Typography>Main Content</Typography>
  </Box>
</Box>
```

</div>
</div>

<a id="Permanent Drawer">
  <h2>Permanent Drawer</h2>
</a>

Always visible drawer pinned to the side. Ideal for desktop applications with consistent navigation.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-drawer-permanent"><label for="toggle-drawer-permanent">Show Code</label>

```jsx
<Box sx={{ display: 'flex' }}>
  <Drawer
    variant="permanent"
    anchor="left"
    sx={{
      width: 240,
      flexShrink: 0,
      '& .MuiDrawer-paper': {
        width: 240,
        boxSizing: 'border-box',
      },
    }}
  >
    <Box sx={{ overflow: 'auto', p: 2 }}>
      <List>
        {['Inbox', 'Starred', 'Send email', 'Drafts'].map((text) => (
          <ListItem key={text}>
            <Typography>{text}</Typography>
          </ListItem>
        ))}
      </List>
      <Divider />
      <List>
        {['All mail', 'Trash', 'Spam'].map((text) => (
          <ListItem key={text}>
            <Typography>{text}</Typography>
          </ListItem>
        ))}
      </List>
    </Box>
  </Drawer>
  <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
    <Typography>Page content goes here</Typography>
  </Box>
</Box>
```

</div>
</div>
