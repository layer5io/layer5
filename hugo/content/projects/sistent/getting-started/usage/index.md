---
title: "Usage Guide"
styles: [sistent-pages]
sistent:
  baseline: true   # live mounts a SistentThemeProvider here: its CssBaseline sets body font, color and background
  group: getting-started
  demos: pages-usage
toc:
  - { link: "#overview", text: "Overview" }
  - { link: "#theme-provider", text: "Theme Provider" }
  - { link: "#component-examples", text: "Component Examples" }
  - { link: "#advanced-usage", text: "Advanced Usage" }
  - { link: "#best-practices", text: "Best Practices" }
# Gatsby: src/pages/projects/sistent/getting-started/usage/index.js → sections/Projects/Sistent/getting-started/usage.
# Live Sistent demos: assets/js/islands/sistent/demos/pages-usage.jsx.
---

<a id="overview"></a>

## Overview

<section>

After installing Sistent, you can immediately start using components in your React application. The most important step is wrapping your application with the<code> SistentThemeProvider </code>to ensure all components have access to the theme context.

{{< sistent-demo name="PagesUsagePrerequisites" />}}

### Quick Start Example

Here's the minimal setup to get started with Sistent:

<div class="showcase">
<div class="items">

{{< sistent-demo name="PagesUsageHello" />}}

</div>
<div class="show-code">
<input type="checkbox" id="toggle-basic-usage"><label for="toggle-basic-usage">Show Code</label>
<div class="code">

```jsx {linenos=inline}
import { SistentThemeProvider } from "@sistent/sistent";
import { Button } from "@sistent/sistent";

function App() {
  return (
    <SistentThemeProvider>
      <Button variant="contained" color="primary">
        Hello Sistent!
      </Button>
    </SistentThemeProvider>
  );
}
```

</div>
</div>
</div>

</section>

## Theme Provider Setup

<section id="theme-provider">

The `SistentThemeProvider` is the foundation of your Sistent application. It provides theme context, manages color modes, and ensures consistent styling across all components.

### Theme Configuration

Configure your theme provider with various options:

<div class="showcase">
<div class="show-code">
<input type="checkbox" id="toggle-Theme-provider"><label for="toggle-Theme-provider">Show Code</label>
<div class="code">

```jsx {linenos=inline}
import { SistentThemeProvider } from "@sistent/sistent";

function App() {
  return (
    <SistentThemeProvider 
      initialMode="dark" // "light" | "dark" | "system"
    >
      {/* Your app components go here */}
      <YourAppContent />
    </SistentThemeProvider>
  );
}
```

</div>
</div>
</div>

<div class="parameter-table">
<h4>Theme Provider Props</h4>
<div class="sp-table-wrapper" role="region" aria-label="Theme Provider Props table" tabindex="0">
<table class="sp-props-table">
<thead>
<tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
</thead>
<tbody>
<tr><td><code>initialMode</code></td><td><code>"light" | "dark" | "system"</code></td><td><code>"system"</code></td><td>Sets the initial color mode</td></tr>
<tr><td><code>theme</code></td><td><code>Theme</code></td><td>Default theme</td><td>Custom theme object</td></tr>
<tr><td><code>children</code></td><td><code>ReactNode</code></td><td>-</td><td>Your application components</td></tr>
</tbody>
</table>
</div>
</div>

{{< sistent-demo name="PagesUsageImportant" />}}

</section>

<section id="component-examples">

## Component Examples

Explore practical examples of Sistent components with different configurations and use cases.

### Button Variations

Sistent provides multiple button variants, colors, and sizes to fit different design needs:

<div class="showcase">
<div class="items">

{{< sistent-demo name="PagesUsageButtons" />}}

</div>
<div class="show-code">
<input type="checkbox" id="toggle-button-variants"><label for="toggle-button-variants">Show Code</label>
<div class="code">

```jsx {linenos=inline}
import { Button, Stack } from "@sistent/sistent";

function ButtonExamples() {
  return (
    <Stack direction="row" spacing={2}>
      <Button variant="contained" color="primary">
        Contained
      </Button>
      <Button variant="outlined" color="secondary">
        Outlined
      </Button>
      <Button variant="text">
        Text Button
      </Button>
      <Button variant="contained" disabled>
        Disabled
      </Button>
    </Stack>
  );
}
```

</div>
</div>
</div>

### Interactive Form Example

A complete form example showcasing multiple components working together:

<div class="showcase">
<div class="items">

{{< sistent-demo name="PagesUsageForm" />}}

</div>
<div class="show-code">
<input type="checkbox" id="toggle-form-example"><label for="toggle-form-example">Show Code</label>
<div class="code">

```jsx {linenos=inline}
import React, { useState } from "react";
import { 
  Card, 
  CardContent, 
  Typography, 
  TextField, 
  Button,
  Stack,
  Box
} from "@sistent/sistent";

function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
  };

  const handleChange = (field) => (e) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value
    }));
  };

  return (
    <Card sx={{ maxWidth: 500, mx: 'auto', p: 2 }}>
      <CardContent>
        <Typography variant="h5" component="h2" gutterBottom>
          Get in Touch
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Fill out the form below and we'll get back to you soon.
        </Typography>
        
        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <TextField 
              label="Full Name" 
              variant="outlined" 
              fullWidth
              required
              value={formData.name}
              onChange={handleChange('name')}
            />
            <TextField 
              label="Email Address" 
              type="email"
              variant="outlined" 
              fullWidth
              required
              value={formData.email}
              onChange={handleChange('email')}
            />
            <TextField 
              label="Message"
              multiline
              rows={4}
              variant="outlined" 
              fullWidth
              value={formData.message}
              onChange={handleChange('message')}
            />
            <Button 
              type="submit"
              variant="contained" 
              color="primary"
              size="large"
              fullWidth
            >
              Send Message
            </Button>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}
```

</div>
</div>
</div>

</section>

## Advanced Usage

<section id="advanced-usage">

### Theme Customization

Create custom themes and use the theme hook for advanced styling:

<div class="showcase">
<div class="show-code">
<input type="checkbox" id="toggle-theme-customization"><label for="toggle-theme-customization">Show Code</label>
<div class="code">

```jsx {linenos=inline}
import { 
  SistentThemeProvider, 
  Button, 
  useTheme,
  createTheme 
} from "@sistent/sistent";

// Custom theme configuration
const customTheme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
      dark: '#115293',
      light: '#42a5f5',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  typography: {
    h1: {
      fontSize: '2.5rem',
      fontWeight: 600,
    },
  },
});

function ThemedButton() {
  const theme = useTheme();
  
  return (
    <Button 
      variant="contained"
      sx={{ 
        backgroundColor: theme.palette.primary.main,
        color: theme.palette.primary.contrastText,
        '&:hover': {
          backgroundColor: theme.palette.primary.dark,
        },
        borderRadius: 2,
        textTransform: 'none',
      }}
    >
      Custom Themed Button
    </Button>
  );
}

function App() {
  return (
    <SistentThemeProvider theme={customTheme}>
      <ThemedButton />
    </SistentThemeProvider>
  );
}
```

</div>
</div>
</div>

### Import Strategies

Optimize your bundle size with smart import strategies:

<div class="showcase">
<div class="show-code">
<input type="checkbox" id="toggle-import-strategies"><label for="toggle-import-strategies">Show Code</label>
<div class="code">

```jsx {linenos=inline}
// ✅ Recommended: Individual component imports
import { Button } from "@sistent/sistent";
import { TextField } from "@sistent/sistent";
import { Card, CardContent } from "@sistent/sistent";

// ✅ Also good: Grouped imports for related components
import { 
  Typography,
  Box,
  Stack,
  Container
} from "@sistent/sistent";

// ❌ Avoid: Importing everything (increases bundle size)
import * as Sistent from "@sistent/sistent";
```

</div>
</div>
</div>

### Working with Icons

Integrate Sistent's comprehensive icon library:

<div class="showcase">
<div class="items">

{{< sistent-demo name="PagesUsageIcons" />}}

</div>
<div class="show-code">
<input type="checkbox" id="toggle-icon-usage"><label for="toggle-icon-usage">Show Code</label>
<div class="code">

```jsx {linenos=inline}
import { 
  Button, 
  IconButton,
  Stack,
  SearchIcon,
  MenuIcon,
  DownloadIcon,
  FavoriteIcon
} from "@sistent/sistent";

function IconExamples() {
  return (
    <Stack direction="row" spacing={2} alignItems="center">
      {/* Button with start icon */}
      <Button 
        startIcon={<SearchIcon />} 
        variant="contained"
      >
        Search
      </Button>
      
      {/* Button with end icon */}
      <Button 
        endIcon={<DownloadIcon />} 
        variant="outlined"
      >
        Download
      </Button>
      
      {/* Icon-only buttons */}
      <IconButton aria-label="menu" size="large">
        <MenuIcon />
      </IconButton>

      <IconButton aria-label="favorite" color="secondary">
        <FavoriteIcon />
      </IconButton>
    </Stack>
  );
}
```

</div>
</div>
</div>

### Responsive Design

Build responsive layouts with Sistent's grid system and breakpoint utilities:

<div class="showcase">
<div class="items">

{{< sistent-demo name="PagesUsageResponsive" />}}

</div>
<div class="show-code">
<input type="checkbox" id="toggle-responsive-usage"><label for="toggle-responsive-usage">Show Code</label>
<div class="code">

```jsx {linenos=inline}
import { 
  Card, 
  CardContent, 
  Typography,
  Box
} from "@sistent/sistent";

function ResponsiveGrid() {
  return (
    <Box sx={{ p: 2 }}>
      <div style={{ 
        display: "grid", 
        gap: "16px",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))"
      }}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Responsive Card 1
            </Typography>
            <Typography variant="body2" color="text.secondary">
              This card adapts to different screen sizes automatically.
            </Typography>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Responsive Card 2
            </Typography>
            <Typography variant="body2" color="text.secondary">
              On mobile, cards stack vertically for better readability.
            </Typography>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Responsive Card 3
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Grid system provides flexible layouts across all devices.
            </Typography>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Responsive Card 4
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Design system ensures visual unity.
            </Typography>
          </CardContent>
        </Card>
      </div>
    </Box>
  );
}
```

</div>
</div>
</div>

</section>

## Best Practices

<section id="best-practices">

- **Theme Provider:** Always wrap your application root with `SistentThemeProvider`. Place it as high as possible in your component tree to ensure all components have access to the theme context.
- **Import Optimization:** Import only the components you need to keep your bundle size minimal. Use individual imports or group related components together rather than importing everything.
- **Consistent Design:** Use consistent component variants, colors, and sizing throughout your application. Create reusable component wrappers for commonly used patterns.
- **Mobile-First:** Leverage Sistent's responsive utilities and breakpoints to create mobile-first designs. Test your components across different screen sizes.
- **Accessibility:** Take advantage of Sistent's built-in accessibility features. Always provide proper labels, ARIA attributes, and ensure adequate color contrast.
- **Theme Customization:** Use design tokens and theme customization for styling rather than overriding CSS directly. This ensures consistency and easier maintenance.

{{< sistent-demo name="PagesUsageProTip" />}}

</section>
