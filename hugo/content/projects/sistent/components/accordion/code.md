---
title: Accordion Code
component: accordion
description: An accordion is a vertically stacked list of headers that can be clicked to reveal or hide associated content. It allows users to toggle between hiding and showing large amounts of content in a compact space.
slug: code
url: /projects/sistent/components/accordion/code/
componentName: accordion
pageType: code
type: sistent
sistent:
  group: components
  component: accordion
  heading: "Accordion"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/accordion/
  demos: accordion
  baseline: true
---

  
The Accordion component provides a consistent way to create expandable and collapsible content sections throughout your application.

<a id="Basic Accordion">
  <h2>Basic Accordion</h2>
</a>

A simple accordion with multiple independent panels. Each panel can be expanded and collapsed without affecting others.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-accordion"><label for="toggle-basic-accordion">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Accordion>
    <AccordionSummary
      expandIcon={<ExpandMoreIcon />}
      aria-controls="panel1-content"
      id="panel1-header"
    >
      <Typography>Accordion 1</Typography>
    </AccordionSummary>
    <AccordionDetails>
      <Typography>
        This is the content for the first accordion panel.
      </Typography>
    </AccordionDetails>
  </Accordion>
  <Accordion>
    <AccordionSummary
      expandIcon={<ExpandMoreIcon />}
      aria-controls="panel2-content"
      id="panel2-header"
    >
      <Typography>Accordion 2</Typography>
    </AccordionSummary>
    <AccordionDetails>
      <Typography>
        This is the content for the second accordion panel.
      </Typography>
    </AccordionDetails>
  </Accordion>
</SistentThemeProvider>
```

</div>
</div>

<a id="Controlled Accordion">
  <h2>Controlled Accordion</h2>
</a>

A controlled accordion where the expanded state is managed by React state. This allows only one panel to be expanded at a time, providing a more focused user experience.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-controlled-accordion"><label for="toggle-controlled-accordion">Show Code</label>

```jsx
const [expanded, setExpanded] = useState(false);

const handleChange = (panel) => (event, isExpanded) => {
  setExpanded(isExpanded ? panel : false);
};

<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Accordion 
    expanded={expanded === 'panel1'} 
    onChange={handleChange('panel1')}
  >
    <AccordionSummary
      expandIcon={<ExpandMoreIcon />}
      aria-controls="panel1bh-content"
      id="panel1bh-header"
    >
      <Typography>General settings</Typography>
    </AccordionSummary>
    <AccordionDetails>
      <Typography>
        This accordion is controlled. Only one panel can be open at a time.
      </Typography>
    </AccordionDetails>
  </Accordion>
  <Accordion 
    expanded={expanded === 'panel2'} 
    onChange={handleChange('panel2')}
  >
    <AccordionSummary
      expandIcon={<ExpandMoreIcon />}
      aria-controls="panel2bh-content"
      id="panel2bh-header"
    >
      <Typography>Users</Typography>
    </AccordionSummary>
    <AccordionDetails>
      <Typography>
        Content for the second panel.
      </Typography>
    </AccordionDetails>
  </Accordion>
</SistentThemeProvider>
```

</div>
</div>

<a id="Default Expanded">
  <h2>Default Expanded</h2>
</a>

Use the <code>defaultExpanded</code> prop to have an accordion panel expanded by default when the component mounts.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-default-expanded"><label for="toggle-default-expanded">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Accordion defaultExpanded>
    <AccordionSummary
      expandIcon={<ExpandMoreIcon />}
      aria-controls="panel1-content"
      id="panel1-header"
    >
      <Typography>Expanded by Default</Typography>
    </AccordionSummary>
    <AccordionDetails>
      <Typography>
        This accordion panel is expanded by default using the 
        defaultExpanded prop.
      </Typography>
    </AccordionDetails>
  </Accordion>
</SistentThemeProvider>
```

</div>
</div>

<a id="Disabled Accordion">
  <h2>Disabled Accordion</h2>
</a>

Use the <code>disabled</code> prop to prevent users from interacting with an accordion panel.

<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-disabled-accordion"><label for="toggle-disabled-accordion">Show Code</label>

```jsx
<SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
  <Accordion disabled>
    <AccordionSummary
      expandIcon={<ExpandMoreIcon />}
      aria-controls="panel1-content"
      id="panel1-header"
    >
      <Typography>Disabled Accordion</Typography>
    </AccordionSummary>
    <AccordionDetails>
      <Typography>
        This content cannot be accessed as the accordion is disabled.
      </Typography>
    </AccordionDetails>
  </Accordion>
</SistentThemeProvider>
```

</div>
</div>
