---
title: Tooltip Code
component: tooltip
description: The Tooltip component displays informative text when users hover over, focus on, or tap an element. Tooltips are designed to enhance accessibility and user understanding of interface elements.
slug: code
url: /projects/sistent/components/tooltip/code/
componentName: tooltip
pageType: code
type: sistent
sistent:
  group: components
  component: tooltip
  heading: "Tooltip"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/tooltip/
  demos: tooltip
  baseline: true
---

<a id="Basic Tooltip">
  <h3>Basic Tooltip</h3>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-tooltip-basic"><label for="toggle-tooltip-basic">Show Code</label>

```jsx
<CustomTooltip title="Submit">
  <span>
    <Button variant="contained" label="Submit" size="medium" />
  </span>
</CustomTooltip>
```

</div>
</div>

<a id="Positioned Example">
  <h3>Positioned Example</h3>
</a>
<p>You can specify the position of the Popper using the <code>placement</code> prop. Here's an example of a Tooltip positioned above its anchor:</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-tooltip-positioned"><label for="toggle-tooltip-positioned">Show Code</label>

```jsx
<Box sx={{ width: 500 }}>
  <Grid container sx={{ justifyContent: "center" }}>
    <Grid item>
      <CustomTooltip title="Add" placement="top-start">
        <span>
          <Button>top-start</Button>
        </span>
      </CustomTooltip>
      <CustomTooltip title="Add" placement="top">
        <span>
          <Button>top</Button>
        </span>
      </CustomTooltip>
      <CustomTooltip title="Add" placement="top-end">
        <span>
          <Button>top-end</Button>
        </span>
      </CustomTooltip>
    </Grid>
  </Grid>
  <Grid container sx={{ justifyContent: "center" }}>
    <Grid item xs={6}>
      <CustomTooltip title="Add" placement="left-start">
        <span>
          <Button>left-start</Button>
        </span>
      </CustomTooltip>
      <br />
      <CustomTooltip title="Add" placement="left">
        <span>
          <Button>left</Button>
        </span>
      </CustomTooltip>
      <br />
      <CustomTooltip title="Add" placement="left-end">
        <span>
          <Button>left-end</Button>
        </span>
      </CustomTooltip>
    </Grid>
    <Grid
      item
      container
      xs={6}
      direction="column"
      sx={{ alignItems: "flex-end" }}
    >
      <Grid item>
        <CustomTooltip title="Add" placement="right-start">
          <span>
            <Button>right-start</Button>
          </span>
        </CustomTooltip>
      </Grid>
      <Grid item>
        <CustomTooltip title="Add" placement="right">
          <span>
            <Button>right</Button>
          </span>
        </CustomTooltip>
      </Grid>
      <Grid item>
        <CustomTooltip title="Add" placement="right-end">
          <span>
            <Button>right-end</Button>
          </span>
        </CustomTooltip>
      </Grid>
    </Grid>
  </Grid>
  <Grid container sx={{ justifyContent: "center" }}>
    <Grid item>
      <CustomTooltip title="Add" placement="bottom-start">
        <span>
          <Button>bottom-start</Button>
        </span>
      </CustomTooltip>
      <CustomTooltip title="Add" placement="bottom">
        <span>
          <Button>bottom</Button>
        </span>
      </CustomTooltip>
      <CustomTooltip title="Add" placement="bottom-end">
        <span>
          <Button>bottom-end</Button>
        </span>
      </CustomTooltip>
    </Grid>
  </Grid>
</Box>
```

</div>
</div>

<a id="Distance from anchor">
  <h3>Distance from anchor</h3>
</a>
<p>
  To adjust the distance between the tooltip and its anchor, you can use the slotProps prop to modify the offset of the popper.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-tooltip-distance"><label for="toggle-tooltip-distance">Show Code</label>

```jsx
<CustomTooltip
  title="Add"
  slotProps={{
    popper: {
      modifiers: [
        {
          name: "offset",
          options: {
            offset: [0, -14],
          },
        },
      ],
    },
  }}
>
  <span>
    <Button variant="contained" size="medium">  
      Offset
    </Button>
  </span>
</CustomTooltip>
```

</div>
</div>

<a id="Variable width">
  <h3>Variable width</h3>
</a>
<p>
  The variant prop in Tooltip allows you to control the tooltips size with predefined styles (standard or small). This makes it easier to adjust the tooltip to fit various UI requirements quickly and consistently.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-tooltip-variable-width"><label for="toggle-tooltip-variable-width">Show Code</label>

```jsx
<CustomTooltip title="Add" variant="standard">
  <span>
    <Button variant="contained" size="medium">
      standard
    </Button>
  </span>
</CustomTooltip>
<CustomTooltip title="Add" variant="small">
  <span>
    <Button variant="contained" size="medium">
      small
    </Button>
  </span>
</CustomTooltip>
```

</div>
</div>

<a id="Follow cursor">
  <h3>Follow Cursor</h3>
</a>
<p>
  Tooltips can be configured to follow the cursor, making it easier to read the content.
</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-tooltip-follow-cursor"><label for="toggle-tooltip-follow-cursor">Show Code</label>

```jsx
<CustomTooltip title="Follow Cursor" followCursor>
  <span>
    <Button variant="contained" size="medium">
      Button
    </Button>
  </span>
</CustomTooltip>
```

</div>
</div>

<a id="Showing and hiding">
  <h3>Showing and Hiding</h3>
</a>
<p>A delay in showing or hiding the tooltip can be added through the <code>enterDelay</code> and <code>leaveDelay</code> props.</p>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode6" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-tooltip-show-hide"><label for="toggle-tooltip-show-hide">Show Code</label>

```jsx
<CustomTooltip title="Add" enterDelay={500} leaveDelay={200}>
  <span>
    <Button variant="text" size="medium">
      [500MS, 200MS]
    </Button>
  </span>
</CustomTooltip>
```

</div>
</div>
