---
title: "About Sistent"
styles: [sistent-pages]
sistent:
  baseline: true   # live mounts a SistentThemeProvider here: its CssBaseline sets body font, color and background
  group: getting-started
  demos: pages-about
toc: []   # live: SistentNavigation/intra-page finds no .main-content anchors here, so the list is empty
# Gatsby: src/pages/projects/sistent/getting-started/about/index.js → sections/Projects/Sistent/getting-started/about.
---

<a id="About Sistent"></a>

## About Sistent

Sistent is an open source design system that offers building blocks to create consistent, accessible, and user-friendly interfaces. It's aimed at developers who want to design applications aligned with the same brand and ensure a uniform user experience across different products.

Sistent leverages Material UI libraries and provides a custom theme on top of it for a consistent look and feel. It includes components, icons, and design tokens that developers can readily integrate into their applications. By using Sistent, developers can save time and effort while maintaining a high-quality user experience.

**Sistent provides a consistent user experience across any frontend software projects that choose to use it.**

'Sistent' is a play on words to ensure that we have a *consistent* theme, components, design tokens, etc across all of the apps that will be using this library. Sistent is a design system that uses the **MUI v5 components** and a **custom theme provider** instead of using the default theme from MUI v5.

Sistent is built with Typescript and Reactjs and contains components and a large collection of icons that can be reused across projects. If you’re interested in joining the project (please do!), let us know, and we will help you get started on contributing.

### Layer5 Brand Resources

<ul class="sp-list">
<li><a href="/brand/brand-guide.pdf" target="_blank" rel="noreferrer">Brand Guide</a></li>
<li><a href="/company/brand">Logos and Brand Kits</a></li>
</ul>

<a id="Installation"></a>

## Installation and Quickstart

To install the Sistent NPM package, run:

<div class="showcase">
<div class="show-code">
<input type="checkbox" id="toggle-installation"><label for="toggle-installation">Show Code</label>
<div class="code">

```jsx
npm i @sistent/sistent
```

</div>
</div>
</div>

After installation, you can import Sistent theme and any Sistent component from "@sistent/sistent". The component needs to be included inside "SistentThemeProvider".

Taking button as an example:

<div class="showcase">
<div class="items">

{{< sistent-demo name="PagesAboutButtons" />}}

</div>
<div class="show-code">
<input type="checkbox" id="toggle-checkbox"><label for="toggle-checkbox">Show Code</label>
<div class="code">

```jsx {linenos=inline}
  import { SistentThemeProvider } from "@sistent/sistent";
  import { Button } from "@sistent/sistent";
     
  <SistentThemeProvider>
    <Button variant="contained">Filled</Button>
    <Button variant="outlined">Outlined</Button>
    <Button variant="text">Text</Button>
  </SistentThemeProvider>
```

</div>
</div>
</div>

<a id="Using local Sistent"></a>

## Using your Local Sistent Fork in a Project

<br>
<ul class="sp-methods">
<li>

### Method 1: File Installation

</li>
<ol>
<li>
<b>Install your local Sistent package in the project</b>

```jsx
npm install <path-to-sistent-on-local-machine>
```

<p>Example:</p>

```jsx {linenos=inline}
# relative path
 npm install ../../sistent

# absolute path
 npm install /home/five/code/sistent
```

<p>This will update your Sistent dependency to:</p>

```jsx
"@sistent/sistent" : "file:../../sistent"
```

</li>
<li>
<b>Build your local Sistent fork</b>
<p>After making changes to your fork, run this command in your local Sistent package.</p>

```jsx
make build
```

</li>
<li>
<b>Run the build command in the project where your local Sistent fork is installed</b>
<p>Example for Meshery UI:</p>

```jsx
make ui-build
```

</li>
</ol>
<p>Now, your project should reflect changes from your local Sistent fork.</p>
<p>If you want to remove the local Sistent fork from your project, run:</p>

```jsx
npm uninstall @sistent/sistent
```

<p>This will remove the local Sistent package from your project. You will have to install the standard package again after running this command:</p>

```jsx
npm install @sistent/sistent
```

<li>

### Method 2: Using npm link

<p>This method allows you to link your local Sistent fork globally for easier development. Follow these steps:</p>
<ol>
<li>
<b>Link your local Sistent package globally</b>
<p>In your local Sistent repo, run the following command:</p>

```jsx {linenos=inline}
cd <path-to-sistent-on-local-machine>
 npm link
```

</li>
<li>
<b>Link Sistent in your project</b>
<p>In the project where you want to use your local Sistent fork, run:</p>

```jsx
npm link @sistent/sistent
```

<p>This will create a symlink in your project's node_modules, pointing to your local Sistent package.</p>
</li>
<li>
<b>Build your local Sistent fork</b>
<p>After making changes to your fork, run this command in your local Sistent package.</p>

```jsx
make build
```

</li>
<li>
<b>Run the build command in the project where your local Sistent fork is installed</b>
<p>Example for Meshery-UI:</p>

```jsx
make ui-build
```

</li>
<li>
<p>Verify that your local fork is correctly linked by running:</p>

```jsx {linenos=inline}
npm ls -g

# expected output:
├── @sistent/sistent@0.14.11 -> ./../../../../<path-to-local-sistent-fork>
```

<p>You can also try this command to verify that your fork is correctly linked:</p>

```jsx {linenos=inline}
ls -l node_modules/@sistent/sistent

# expected output:
node_modules/@sistent/sistent -> ../../../../../sistent
```

</li>
<li>
<p>To revert back to the official version of Sistent, run:</p>

```jsx
npm unlink @sistent/sistent
```

<p>Then reinstall the official version, using this command:</p>

```jsx
npm install @sistent/sistent
```

</li>
</ol>
</li>
</ul>

To contribute to projects using Sistent e.g. [meshery-ui](https://github.com/meshery/meshery/issues?q=is%3Aissue%20state%3Aopen%20label%3Acomponent%2Fui) and others, you can refer to the [Sistent set-up guide](https://github.com/layer5io/sistent?tab=readme-ov-file#installation), [Hands-on Training Session: Migrating Components to MUI v5 and Sistent](https://discuss.meshery.io/t/hands-on-training-session-migrating-components-to-mui-v5-and-sistent/6589), [Training: contributing to Sistent,](https://www.youtube.com/live/lsw9KA__iu4?si=o8gpZdSHcqO2OKxE) and [Websites call](https://www.youtube.com/live/yiXkxbibLUU?si=Dybj5qr0VLhLWEpl) , where experienced contributors demonstrate how to use Sistent in various projects.
