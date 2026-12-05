---
title: Pagination Code
component: pagination
description: The Pagination component helps users navigate through multiple pages of content. It provides a clear interface for moving between pages and understanding the current position within a larger dataset.
slug: code
url: /projects/sistent/components/pagination/code/
componentName: pagination
pageType: code
type: sistent
sistent:
  group: components
  component: pagination
  heading: "Pagination"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/pagination/
  demos: pagination
  baseline: true
---

<a id="Basic Pagination">
  <h3>Basic Pagination</h3>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-pagination"><label for="toggle-basic-pagination">Show Code</label>

```jsx

    <Pagination 
      count={10} 
      page={1} 
      onChange={(event, page) => handleChange(page)} 
    />
```

</div>
</div>

<a id="Sizes">
  <h3>Pagination Sizes</h3>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-pagination-sizes"><label for="toggle-pagination-sizes">Show Code</label>

```jsx

    <Pagination size="small" count={10} />
    <Pagination size="medium" count={10} />
    <Pagination size="large" count={10} />
```

</div>
</div>

<a id="Styling">
  <h3>Custom Styling</h3>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-styled-pagination"><label for="toggle-styled-pagination">Show Code</label>

```jsx

    <Pagination
      count={10}
      color="primary"
      variant="outlined"
      shape="rounded"
    />
```

</div>
</div>

<a id="Outline">
  <h3>Pagination with Outline</h3>
</a>

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-pagination-outline"><label for="toggle-pagination-outline">Show Code</label>

```jsx

    <Pagination
      count={10}
      variant="outlined"
      color="secondary"
    />
```

</div>
</div>
