---
title: "Installation"
styles: [sistent-pages]
sistent:
  group: getting-started
toc:
  - { link: "#overview", text: "Overview" }
  - { link: "#installation", text: "Installation" }
  - { link: "#quick-start", text: "Quick Start" }
  - { link: "#contributing", text: "Contributing" }
# Gatsby: src/pages/projects/sistent/getting-started/installation/index.js → sections/Projects/Sistent/getting-started/installation.
---

<a id="overview"></a>

## Overview

Sistent is a React-based design system from Layer5. To get started, make sure your environment meets the requirements specified in the project's canonical <a href="https://github.com/layer5io/sistent/blob/master/package.json" target="_blank" rel="noopener noreferrer"><code>package.json</code></a>. You will also need **Node.js** `>=16.x`.

<a id="installation"></a>

## Installation

Install Sistent using your preferred package manager:

### Using npm

```javascript
npm install @sistent/sistent
```

### Using yarn

```javascript
yarn add @sistent/sistent
```

<a id="quick-start"></a>

## Quick Start

Wrap your application with `SistentThemeProvider` to enable theming and start using components. The theme provider automatically handles light/dark mode switching based on system preferences.

```javascript {linenos=inline}
import { SistentThemeProvider, Button } from "@sistent/sistent";

  function App() {
    return (
      <SistentThemeProvider>
        <Button variant="contained" color="primary">
          Hello Sistent!
        </Button>
      </SistentThemeProvider>
    );
  }

  export default App;
```

**That's it!** Your Sistent components will automatically inherit the Layer5 design system with proper theming, spacing, and colors. Components such as `Button` will also respond to system dark mode changes automatically.

<a id="contributing"></a>

## Contributing

If you want to contribute or use it in your project locally, see our &nbsp;<a href="https://github.com/layer5io/sistent#contributing-to-sistent" target="_blank" rel="noopener noreferrer">Contributing Guide</a> for complete setup instructions.
