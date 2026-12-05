---
title: "Design Tokens"
styles: [sistent-pages]
sistent:
  baseline: true   # live mounts a SistentThemeProvider here: its CssBaseline sets body font, color and background
  group: getting-started
  demos: pages-tokens
toc:
  - { link: "#overview", text: "Overview" }
  - { link: "#accessing-tokens", text: "Accessing Tokens" }
  - { link: "#color-system", text: "Color System" }
  - { link: "#typography", text: "Typography" }
  - { link: "#spacing", text: "Spacing" }
  - { link: "#examples", text: "Examples" }
# Gatsby: src/pages/projects/sistent/getting-started/tokens/index.js → sections/Projects/Sistent/getting-started/tokens.
# Live Sistent demos: assets/js/islands/sistent/demos/pages-tokens.jsx.
---

<a id="overview"></a>

## Overview

Design tokens are the foundation of Sistent's design system. They are named values that store visual design attributes like colors, spacing, and typography scales. Instead of hardcoding values like `#00B39F` or `16px`, you reference semantic tokens that automatically adapt to different themes and contexts.

{{< sistent-demo name="PagesTokensAlert" />}}

<a id="accessing-tokens"></a>

## Accessing Tokens

All design tokens are available through the theme object using the `useTheme` hook:

<div class="showcase">
<div class="show-code">
<input type="checkbox" id="toggle-basic-access"><label for="toggle-basic-access">Show Code</label>
<div class="code">

```jsx {linenos=inline}
import { useTheme } from "@sistent/sistent";

function MyComponent() {
  const theme = useTheme();
  
  return (
    <div style={{
      backgroundColor: theme.palette.primary.main,
      color: theme.palette.primary.contrastText,
      padding: theme.spacing(2)
    }}>
      Using Sistent design tokens
    </div>
  );
}
```

</div>
</div>
</div>

<a id="color-system"></a>

## Color System

Sistent uses Layer5's brand colors as the foundation, with additional semantic colors for UI states.

<div class="showcase">
<div class="items">

{{< sistent-demo name="PagesTokensColors" />}}

</div>
<div class="show-code">
<input type="checkbox" id="toggle-colors"><label for="toggle-colors">Show Code</label>
<div class="code">

```jsx {linenos=inline}
// Primary brand colors
theme.palette.primary.main      // Layer5 Green
theme.palette.secondary.main    // Layer5 Orange

// Semantic colors
theme.palette.error.main        // Error red
theme.palette.success.main      // Success green
theme.palette.warning.main      // Warning orange
theme.palette.info.main         // Info blue

// Background and text
theme.palette.background.default
theme.palette.text.primary
```

</div>
</div>
</div>

<a id="typography"></a>

## Typography

Typography tokens provide consistent text styling across all components.

<div class="showcase">
<div class="items">

{{< sistent-demo name="PagesTokensTypography" />}}

</div>
<div class="show-code">
<input type="checkbox" id="toggle-Typography"><label for="toggle-Typography">Show Code</label>
<div class="code">

```jsx {linenos=inline}
// Typography scale
theme.typography.h1             // Large headings
theme.typography.h6             // Small headings
theme.typography.body1          // Primary body text
theme.typography.body2          // Secondary body text

// Font properties
theme.typography.fontFamily     // Primary font
theme.typography.fontWeightBold // Font weights
```

</div>
</div>
</div>

<a id="spacing"></a>

## Spacing

Sistent uses an 8px-based spacing system. All spacing values are multiples of 8px for consistent layouts.

<div class="showcase">
<div class="items">

{{< sistent-demo name="PagesTokensSpacing" />}}

</div>
<div class="show-code">
<input type="checkbox" id="toggle-Spacing"><label for="toggle-Spacing">Show Code</label>
<div class="code">

```jsx {linenos=inline}
// 8px-based spacing system
theme.spacing(1)    // 8px
theme.spacing(2)    // 16px
theme.spacing(3)    // 24px
theme.spacing(4)    // 32px

// Usage in components
<Box sx={{ p: 2, mb: 3 }}>
  {/* padding: 16px, margin-bottom: 24px */}
</Box>
```

</div>
</div>
</div>

<a id="examples"></a>

## Practical Examples

Here's how to use multiple token categories together in real components:

<div class="showcase">
<div class="items">

{{< sistent-demo name="PagesTokensCard" />}}

</div>
<div class="show-code">
<input type="checkbox" id="toggle-practical-example"><label for="toggle-practical-example">Show Code</label>
<div class="code">

```jsx {linenos=inline}
import { styled, Card, Typography } from "@sistent/sistent";

const ProductCard = styled(Card)(({ theme }) => ({
  // Background and borders using color tokens
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  
  // Consistent spacing using spacing tokens
  padding: theme.spacing(3),
  marginBottom: theme.spacing(2),
  
  // Typography tokens for text hierarchy
  '& .product-title': {
    ...theme.typography.h5,
    color: theme.palette.text.primary,
    marginBottom: theme.spacing(1),
    fontWeight: theme.typography.fontWeightMedium,
  },
  
  '& .product-description': {
    ...theme.typography.body1,
    color: theme.palette.text.secondary,
    marginBottom: theme.spacing(2),
    lineHeight: 1.6,
  },
  
  '& .product-price': {
    ...theme.typography.h6,
    color: theme.palette.primary.main,
    fontWeight: theme.typography.fontWeightBold,
  },
  
  // Interactive states with color tokens
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
    transform: 'translateY(-2px)',
    transition: 'all 0.2s ease-in-out',
  },
  
  // Responsive spacing
  [theme.breakpoints.up('md')]: {
    padding: theme.spacing(4),
  },
}));

// Usage example
function ProductShowcase({ products }) {
  return (
    <div style={{ gap: theme.spacing(2) }}>
      {products.map(product => (
        <ProductCard key={product.id}>
          <div className="product-title">{product.name}</div>
          <div className="product-description">{product.description}</div>
          <div className="product-price">`$`{product.price}</div>
        </ProductCard>
      ))}
    </div>
  );
}
```

</div>
</div>
</div>

### Implementation Guidelines

<br>

- Always use tokens instead of hardcoded values for maintainable code
- Tokens automatically adapt to light/dark themes without additional configuration
- Use `useTheme()` hook to access all available design tokens
- Prefer semantic color names (primary, error) over specific hex values
- Follow the 8px spacing grid system for consistent visual rhythm
- Test components in both light and dark themes to ensure proper contrast
