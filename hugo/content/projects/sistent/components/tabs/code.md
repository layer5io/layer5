---
title: Tabs Code
component: tabs
description: Here are code examples for all different variations and props of the Tabs component. Each example shows the implementation with a live preview and copyable code.
slug: code
url: /projects/sistent/components/tabs/code/
componentName: tabs
pageType: code
type: sistent
sistent:
  group: components
  component: tabs
  heading: "Tabs"
  tab: code
  tabs: [overview, guidance, code]
  base: /projects/sistent/components/tabs/
  demos: tabs
  baseline: true
---

<a id="Basic Tabs">
  <h2>Basic Tabs</h2>
</a>
<p>
  Standard horizontal tabs with controlled state and content panels.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode1" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-basic-tabs"><label for="toggle-basic-tabs">Show Code</label>

```jsx
import { Tabs, Tab, Box, Typography } from "@sistent/sistent";

function BasicTabs() {
  const [value, setValue] = useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Tabs value={value} onChange={handleChange}>
        <Tab label="Dashboard" />
        <Tab label="Analytics" />
        <Tab label="Settings" />
      </Tabs>
      <TabPanel value={value} index={0}>
        Dashboard Content
      </TabPanel>
      <TabPanel value={value} index={1}>
        Analytics Content
      </TabPanel>
      <TabPanel value={value} index={2}>
        Settings Content
      </TabPanel>
    </Box>
  );
}
```

</div>
</div>

<a id="Scrollable Tabs">
  <h2>Scrollable Tabs</h2>
</a>
<p>
  Tabs that can scroll horizontally when content overflows the container width.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode2" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-scrollable-tabs"><label for="toggle-scrollable-tabs">Show Code</label>

```jsx
import { Tabs, Tab, Box } from "@sistent/sistent";

function ScrollableTabs() {
  const [value, setValue] = useState(0);

  return (
    <Box sx={{ maxWidth: 400 }}>
      <Tabs 
        value={value} 
        onChange={(e, newValue) => setValue(newValue)}
        variant="scrollable"
        scrollButtons="auto"
      >
        <Tab label="Overview" />
        <Tab label="Performance" />
        <Tab label="Security" />
        <Tab label="Integrations" />
        <Tab label="Billing" />
        <Tab label="Team" />
      </Tabs>
    </Box>
  );
}
```

</div>
</div>

<a id="Full Width Tabs">
  <h2>Full Width Tabs</h2>
</a>
<p>
  Tabs that expand to fill the entire width of their container.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode3" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-fullwidth-tabs"><label for="toggle-fullwidth-tabs">Show Code</label>

```jsx
import { Tabs, Tab, Box } from "@sistent/sistent";

function FullWidthTabs() {
  const [value, setValue] = useState(0);

  return (
    <Box sx={{ width: '100%' }}>
      <Tabs 
        value={value} 
        onChange={(e, newValue) => setValue(newValue)}
        variant="fullWidth"
      >
        <Tab label="Profile" />
        <Tab label="Account" />
        <Tab label="Preferences" />
      </Tabs>
    </Box>
  );
}
```

</div>
</div>

<a id="Vertical Tabs">
  <h2>Vertical Tabs</h2>
</a>
<p>
  Tabs arranged vertically, perfect for sidebar navigation.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode4" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-vertical-tabs"><label for="toggle-vertical-tabs">Show Code</label>

```jsx
import { Tabs, Tab, Box } from "@sistent/sistent";

function VerticalTabs() {
  const [value, setValue] = useState(0);

  return (
    <Box sx={{ 
      flexGrow: 1, 
      bgcolor: 'background.paper', 
      display: 'flex', 
      height: 300 
    }}>
      <Tabs
        orientation="vertical"
        variant="scrollable"
        value={value}
        onChange={(e, newValue) => setValue(newValue)}
        sx={{ borderRight: 1, borderColor: 'divider' }}
      >
        <Tab label="General" />
        <Tab label="Privacy" />
        <Tab label="Security" />
        <Tab label="Notifications" />
      </Tabs>
      <TabPanel value={value} index={0}>
        General Settings
      </TabPanel>
    </Box>
  );
}
```

</div>
</div>

<a id="Icon Tabs">
  <h2>Icon Tabs</h2>
</a>
<p>
  Tabs enhanced with icons for better visual context and usability.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode5" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-icon-tabs"><label for="toggle-icon-tabs">Show Code</label>

```jsx
import { Tabs, Tab, Box } from "@sistent/sistent";
import HomeIcon from "@mui/icons-material/Home";
import SearchIcon from "@mui/icons-material/Search";
import FavoriteIcon from "@mui/icons-material/Favorite";
import PersonIcon from "@mui/icons-material/Person";

function IconTabs() {
  const [value, setValue] = useState(0);

  return (
    <Box sx={{ width: '100%' }}>
      <Tabs value={value} onChange={(e, newValue) => setValue(newValue)}>
        <Tab icon={<HomeIcon />} label="Home" />
        <Tab icon={<SearchIcon />} label="Search" />
        <Tab icon={<FavoriteIcon />} label="Favorites" />
        <Tab icon={<PersonIcon />} label="Profile" />
      </Tabs>
    </Box>
  );
}
```

</div>
</div>

<a id="Disabled Tabs">
  <h2>Disabled Tabs</h2>
</a>
<p>
  Individual tabs can be disabled to indicate unavailable functionality.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode6" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-disabled-tabs"><label for="toggle-disabled-tabs">Show Code</label>

```jsx
import { Tabs, Tab } from "@sistent/sistent";

function DisabledTabs() {
  const [value, setValue] = useState(0);

  return (
    <Tabs value={value} onChange={(e, newValue) => setValue(newValue)}>
      <Tab label="Basic Plan" />
      <Tab label="Pro Features" disabled />
      <Tab label="Enterprise" disabled />
      <Tab label="Support" />
    </Tabs>
  );
}
```

</div>
</div>

<a id="Colored Tabs">
  <h2>Colored Tabs</h2>
</a>
<p>
  Customize the indicator and text colors to match your design system.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode7" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-colored-tabs"><label for="toggle-colored-tabs">Show Code</label>

```jsx
import { Tabs, Tab, Box, SistentThemeProvider } from "@sistent/sistent";
import { useStyledDarkMode } from "../../../../theme/app/useStyledDarkMode";

function ColoredTabs() {
  const [value, setValue] = useState(0);
  const { isDark } = useStyledDarkMode();

  return (
    <Box sx={{ width: '100%' }}>
      <SistentThemeProvider initialMode={isDark ? "dark" : "light"}>
        <Tabs 
          value={value} 
          onChange={(e, newValue) => setValue(newValue)}
          indicatorColor="secondary"
          textColor="secondary"
          sx={{
            '& .MuiTab-root': {
              color: isDark ? "#90caf9" : "#1976d2",
            },
            '& .Mui-selected': {
              color: isDark ? "#f48fb1" : "#d81b60",
            },
            '& .MuiTabs-indicator': {
              backgroundColor: isDark ? "#f48fb1" : "#d81b60",
            }
          }}
        >
          <Tab label="Home" />
          <Tab label="Profile" />
          <Tab label="Settings" />
        </Tabs>
      </SistentThemeProvider>
    </Box>
  );
}
```

</div>
</div>

<a id="Controlled Tabs">
  <h2>Controlled Tabs with External Controls</h2>
</a>
<p>
  Programmatically control which tab is active using external buttons or logic.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode8" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-controlled-tabs"><label for="toggle-controlled-tabs">Show Code</label>

```jsx
import { Tabs, Tab, Box, Button } from "@sistent/sistent";

function ControlledTabs() {
  const [value, setValue] = useState(0);

  const handleNext = () => {
    setValue((prev) => (prev + 1) % 3);
  };

  return (
    <Box>
      <Tabs value={value} onChange={(e, newValue) => setValue(newValue)}>
        <Tab label="Step 1" />
        <Tab label="Step 2" />
        <Tab label="Step 3" />
      </Tabs>
      <Box sx={{ mt: 2 }}>
        <Button onClick={handleNext}>Next Step</Button>
      </Box>
    </Box>
  );
}
```

</div>
</div>

<a id="Wrapped Labels Tabs">
  <h2>Wrapped Labels Tabs</h2>
</a>
<p>
  Tabs with longer labels that can wrap to multiple lines when needed.
</p>
<div class="showcase">
<div class="items">
{{< sistent-demo name="InlineCode9" />}}
</div>
<div class="show-code"><input type="checkbox" id="toggle-wrapped-tabs"><label for="toggle-wrapped-tabs">Show Code</label>

```jsx
import { Tabs, Tab, Box } from "@sistent/sistent";

function WrappedLabelTabs() {
  const [value, setValue] = useState(0);

  return (
    <Box sx={{ width: '100%' }}>
      <Tabs 
        value={value} 
        onChange={(e, newValue) => setValue(newValue)}
        sx={{
          '& .MuiTab-root': {
            minHeight: 72,
            alignItems: 'center',
            whiteSpace: 'normal',
            textAlign: 'center'
          }
        }}
      >
        <Tab label="User Management and Permissions" />
        <Tab label="Data Analytics and Reporting" />
        <Tab label="System Configuration" />
      </Tabs>
    </Box>
  );
}
```

</div>
</div>
