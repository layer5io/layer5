---
title: List Code
component: list
description: The List component displays a list of items in a structured and accessible manner. Variants include simple lists, lists with icons, lists with avatars, and lists with action buttons.
slug: code
url: /projects/sistent/components/list/code/
componentName: list
pageType: code
type: sistent
sistent:
  group: components
  component: list
  heading: "List"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/list/
  demos: list
  baseline: true
---

<a id="Simple List">
  <h3>Simple List</h3>
</a>

This is a basic list with plain text items.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-simple-list"><label for="toggle-simple-list">Show Code</label>

```jsx
  <List>
       <ListItem><ListItemText primary="Layer5 Sistent 1" /></ListItem> 
       <ListItem><ListItemText primary="Layer5 Sistent 2" /></ListItem> 
       <ListItem><ListItemText primary="Layer5 Sistent 3" /></ListItem> 
  </List>
```

</div>
</div>

<a id="List With Icons">
  <h3>List with Icons</h3>
</a>

List items can be paired with icons to add visual cues.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-icon-list"><label for="toggle-icon-list">Show Code</label>

```jsx
  <List>
       <ListItem><ListItemIcon><StarIcon /></ListItemIcon><ListItemText primary="Layer5 Sistent Starred" /></ListItem>
       <ListItem><ListItemIcon><CalendarTodayIcon /></ListItemIcon><ListItemText primary="Layer5 Sistent Calender" /></ListItem>
       <ListItem><ListItemIcon><NotificationsIcon /></ListItemIcon><ListItemText primary="Layer5 Sistent Notification" /></ListItem>
  </List>
```

</div>
</div>

<a id="List With Avatars">
  <h3>List with Avatars</h3>
</a>

Use avatars for list items representing people or entities.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-avatar-list"><label for="toggle-avatar-list">Show Code</label>

```jsx
  <List>
       <ListItem><ListItemAvatar><PersonIcon /></ListItemAvatar><ListItemText primary="Layer5 Sistent User 1" /></ListItem>
       <ListItem><ListItemAvatar><EngineeringIcon /></ListItemAvatar><ListItemText primary="Layer5 Sistent User 2" /></ListItem>
       <ListItem><ListItemAvatar><PersonIcon /></ListItemAvatar><ListItemText primary="Layer5 Sistent User 3" /></ListItem>
  </List>
```

</div>
</div>

<a id="List With Subheader">
  <h3>List with Subheader</h3>
</a>

Organize list items under different subheaders for better grouping.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-subheader-list"><label for="toggle-subheader-list">Show Code</label>

```jsx
  <List>
       <ListSubheader>Section 1</ListSubheader>
       <ListItem><ListItemText primary="Layer5 Sistent A" /></ListItem>
       <ListItem><ListItemText primary="Layer5 Sistent B" /></ListItem>      
       <ListSubheader>Section 2</ListSubheader>
       <ListItem><ListItemText primary="Layer5 Sistent C" /></ListItem>
       <ListItem><ListItemText primary="Layer5 Sistent D" /></ListItem>
  </List>
```

</div>
</div>

<a id="List With ActionButtons">
  <h3>List with Action Buttons</h3>
</a>

Lists can also have action buttons for added interactivity.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-button-list"><label for="toggle-button-list">Show Code</label>

```jsx
  <List>
       <ListItemButton onClick={() => {}}> Layer5 Sistent Action 1</ListItemButton>
       <ListItemButton onClick={() => {}}>Layer5 Sistent Action 2</ListItemButton>
  </List>
```

</div>
</div>

<a id="Nested List">
  <h3>List with Nested Items</h3>
</a>

Lists can also be nested to represent hierarchical structures.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode6" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-nested-list"><label for="toggle-nested-list">Show Code</label>

```jsx
  <List sx={{ width: "100%", maxWidth: 360, padding: 2, bgcolor: "background.paper" }} component="nav">
       <ListSubheader component="div" id="nested-list-subheader"> Layer5 Main Section </ListSubheader>
       <ListItemButton onClick={toggleOpen1}> 
           <ListItemText primary="Layer5 Main Item 1" />
           {open1 ? <ExpandLess /> : <ExpandMore />} 
       </ListItemButton>
       <Collapse in={open1} timeout="auto" unmountOnExit>
         <List component="div" disablePadding sx={{ pl: 4 }}>
           <ListItem> <ListItemText primary="Layer5 Sub Item 1.1" /></ListItem>
           <ListItem> <ListItemText primary="Layer5 Sub Item 1.2" /></ListItem>
         </List>
       </Collapse>
       <ListItemButton onClick={toggleOpen2}> 
         <ListItemText primary="Layer5 Main Item 2" />
         {open2 ? <ExpandLess /> : <ExpandMore />}  
       </ListItemButton>
       <Collapse in={open2} timeout="auto" unmountOnExit>
         <List component="div" disablePadding sx={{ pl: 4 }}>
           <ListItem><ListItemText primary="Layer5 Sub Item 2.1" /></ListItem>
           <ListItem><ListItemText primary="Layer5 Sub Item 2.2" /></ListItem>
         </List>
       </Collapse>
  </List>
```

</div>
</div>

<a id="List Control With Checkboxes">
  <h3>List Control with Checkboxes</h3>
</a>

Add checkboxes to list items for selection. A checkbox can either be a primary action or a secondary action.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode7" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-checkbox-list"><label for="toggle-checkbox-list">Show Code</label>

```jsx
  <List sx={{ width: "100%", maxWidth: 360 }}>
       {[0, 1, 2, 3].map((value) => {
         const labelId = "checkbox-list-label-" + value;
         return (
           <ListItem key={value} disablePadding>
             <ListItemButton onClick={() => handleToggle(value)} dense>
               <ListItemIcon>
                 <Checkbox
                   edge="start"
                   checked={checked.includes(value)}
                   tabIndex={-1}
                   disableRipple
                   inputProps={{ "aria-labelledby": labelId }}
                 />
               </ListItemIcon>
               <ListItemText id={labelId} primary={"Layer5 Sistent Item " + (value + 1)} />
             </ListItemButton>
           </ListItem>
         );
       })}
  </List>
```

</div>
</div>
