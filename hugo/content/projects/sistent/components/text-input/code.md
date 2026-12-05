---
title: Text Input Code
component: text-input
description: Code examples for implementing the Text Input component.
slug: code
url: /projects/sistent/components/text-input/code/
componentName: text-input
pageType: code
type: sistent
sistent:
  group: components
  component: text-input
  heading: "Text Input"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/text-input/
  demos: text-input
  baseline: true
---

<p>
  The <code>Input</code> component is essential for collecting user data in forms.
  It provides immediate feedback during data entry, supports various input types,
  and maintains consistency with your application's design system.
</p>

<a id="Basic Input">
  <h2>Basic Text Input</h2>
</a>
<p>
  A simple input field for collecting single-line text data. This is the most common
  form of text input used across applications.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-input-basic"><label for="toggle-input-basic">Show Code</label>

```jsx
<Input placeholder="Enter your name" />
```

</div>
</div>

<a id="Input with Label">
  <h2>Labeled Input</h2>
</a>
<p>
  Inputs with labels provide better accessibility and user guidance. Labels clearly
  identify the purpose of each input field and support screen readers.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-input-labeled"><label for="toggle-input-labeled">Show Code</label>

```jsx
<Input
  label="Email Address"
  type="email"
  placeholder="example@domain.com"
  required
/>
```

</div>
</div>

<a id="Multiline Input">
  <h2>Multiline Text Input</h2>
</a>
<p>
  For longer text content that may span multiple lines. The multiline input
  automatically expands to accommodate content and provides users with adequate space.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-input-multiline"><label for="toggle-input-multiline">Show Code</label>

```jsx
<Input
  placeholder="Share your thoughts..."
  multiline
  rows={4}
/>
```

</div>
</div>

<a id="Color Options">
  <h2>Color Options</h2>
</a>
<p>
  Input components support various color themes to match your application's
  design system. Colors can convey different meanings or states within your interface.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-input-colors"><label for="toggle-input-colors">Show Code</label>

```jsx
<Input color="primary" placeholder="Primary" />
<Input color="secondary" placeholder="Secondary" />
<Input color="success" placeholder="Success" />
```

</div>
</div>

<a id="Input Types">
  <h2>Different Input Types</h2>
</a>
<p>
  Various input types provide specialized behavior and validation for different
  data formats. Choose the appropriate type to enhance user experience and data quality.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-input-types"><label for="toggle-input-types">Show Code</label>

```jsx
<Input
  type="password"
  label="Password"
  placeholder="Enter password"
  required
/>
<Input
  type="number"
  label="Age"
  placeholder="25"
/>
<Input
  type="tel"
  label="Phone"
  placeholder="+1 (555) 123-4567"
/>
```

</div>
</div>

<a id="Error State">
  <h2>Error State</h2>
</a>
<p>
  Error states provide visual feedback when validation fails. Combined with helper text,
  they guide users toward resolving input issues effectively.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode6" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-input-error"><label for="toggle-input-error">Show Code</label>

```jsx
<Input
  label="Username"
  placeholder="Enter username"
  error
  helperText="Username is already taken"
/>
```

</div>
</div>

<a id="Disabled State">
  <h2>Disabled State</h2>
</a>
<p>
  Disabled inputs are non-interactive and typically used for read-only data
  or when certain conditions haven't been met to enable the input.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode7" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-input-disabled"><label for="toggle-input-disabled">Show Code</label>

```jsx
<Input
  label="Read-only Field"
  value="This field is disabled"
  disabled
/>
```

</div>
</div>
