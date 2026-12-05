---
title: Switch Code
component: switch
description: The Switch component allows users to toggle a setting between two states—on or off.
slug: code
url: /projects/sistent/components/switch/code/
componentName: switch
pageType: code
type: sistent
sistent:
  group: components
  component: switch
  heading: "Switch"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/switch/
  demos: switch
  baseline: true
---

<a id="Basic Switch">
  <h2>Basic Switch</h2>
</a>
<p>
  This is the default switch style used to represent changes between two states.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-switch"><label for="toggle-basic-switch">Show Code</label>

```jsx
  <SistentThemeProvider>
      <Switch/>
  </SistentThemeProvider>
```

</div>
</div>

<a id="Disabled Switch">
  <h2>Disabled Switch</h2>
</a>
<p>
  Disabled switches show the state but are not interactive.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-disabled-switch"><label for="toggle-disabled-switch">Show Code</label>

```jsx
  <SistentThemeProvider>
      <Switch checked={false} disabled />
  </SistentThemeProvider>
```

</div>
</div>

<a id="Labeled Switch">
  <h2>Labeled Switch</h2>
</a>
<p>
  Labels describe the action being toggled and improve accessibility.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-labeled-switch"><label for="toggle-labeled-switch">Show Code</label>

```jsx
  <SistentThemeProvider>
      <FormControlLabel
        control={
          <Switch
            checked={checked}
            onChange={handleChange}
            name="demoSwitch"
            color="primary"
          />
        }
        label="Enable Notifications"
      />
  </SistentThemeProvider>
```

</div>
</div>

<a id="Small Switch">
  <h2>Small Switch</h2>
</a>
<p>
  Use the <code>size="small"</code> prop for a more compact version.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-small-switch"><label for="toggle-small-switch">Show Code</label>

```jsx
  <SistentThemeProvider>
      <Switch
        size="small"
        checked={checked}
        onChange={handleChange}
        inputProps={{ 'aria-label': 'toggle something' }}
      />
  </SistentThemeProvider>
```

</div>
</div>
