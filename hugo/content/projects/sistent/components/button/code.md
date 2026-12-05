---
title: Button Code
component: button
description: A button is an interactive element that triggers a specific action, takes users where they need to go, and points out what happens next in a given flow.

slug: code
url: /projects/sistent/components/button/code/
componentName: button
pageType: code
type: sistent
sistent:
  group: components
  component: button
  heading: "Button"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/button/
  demos: button
  baseline: true
---

Buttons communicate actions to users and they can be placed at several places throughout the user interface.

<a id="Basic Button">
  <h2>Basic Button</h2>
</a>

The button comes in three types: Filled, Outlined, and Text.

<h3>Filled Button</h3>

Mostly used for high-emphasis actions and are primarily distinguished by their fill. They are used to represent actions that are primary to the solution.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-filled-button"><label for="toggle-filled-button">Show Code</label>

```jsx
  <SistentThemeProvider>
       <Button variant="contained">Filled</Button>
  </SistentThemeProvider>
```

</div>
</div>

<h3>Outlined Button</h3>

Can be used for both medium and sometimes high-emphasis actions.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-outlined-button"><label for="toggle-outlined-button">Show Code</label>

```jsx
  <SistentThemeProvider>
       <Button variant="outlined">Outlined</Button>
  </SistentThemeProvider>
```

</div>
</div>

<h3>Text Button</h3>

Mostly used for less pronounced and very low emphasis actions. Can also be used for text links as well.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-text-button"><label for="toggle-text-button">Show Code</label>

```jsx
  <SistentThemeProvider>
       <Button variant="text">Text</Button>
  </SistentThemeProvider>
```

</div>
</div>

<a id="Sizes">
  <h2>Sizes</h2>
</a>

For now, two different sizes of buttons exist: 56px height and 48px height.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-button-sizes"><label for="toggle-button-sizes">Show Code</label>

```jsx
  <SistentThemeProvider>
       <Button variant="contained">48px Height</Button>
       <Button variant="contained">56px Height</Button>
  </SistentThemeProvider>
```

</div>
</div>

<a id="Adding Icons">
  <h2>Adding Icons</h2>
</a>

Icons are mostly added to filled and outlined buttons and they are used to better describe the information being passed across by the button’s label.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-adding-icons"><label for="toggle-adding-icons">Show Code</label>

```jsx
  <SistentThemeProvider>
      <Button
        variant="contained"
        size="medium"
        endIcon={<FaArrowRight size={12} />}
      >
        Next
      </Button>
  </SistentThemeProvider>
```

</div>
</div>
