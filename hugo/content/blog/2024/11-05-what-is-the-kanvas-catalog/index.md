---
title: "What is the Kanvas Catalog?"
subtitle: "Ready-to-go templates for cloud and cloud native infrastructure"
date: 2024-11-05 09:00:00 -0000
author: Layer5 Team
thumbnail: catalog2.webp
darkthumbnail: catalog.webp
description: "A comprehensive guide to the Kanvas Catalog, a collection of curated, pre-built, and ready-to-use cloud and cloud native infrastructure configurations."
content_type: Blog
category: Kanvas
tags:
  - Catalog
featured: false
resource: true
product: Kanvas
slug: 11-05-what-is-the-kanvas-catalog
url: /blog/kanvas/what-is-the-kanvas-catalog/
categories: ["Kanvas"]
---

### What is the Kanvas Catalog?

[Kanvas Catalog](/cloud-native-management/catalog) is a hub for sharing and discovering best practices, reusable templates, and operational patterns for Kubernetes and cloud-native infrastructure. It's like a marketplace where you can find and contribute pre-built infrastructure configurations and operational views. The Catalog is a part of the Kanvas platform, which is a comprehensive suite of tools for managing cloud-native infrastructure.

<div class="note"> <a href="https://cloud.layer5.io/catalog">Explore the catalog</a></div>

### What can you find in the Catalog?

- Design Patterns: Ready-made blueprints for common infrastructure and application architectures. These patterns can save you significant time and effort in designing your deployments.  
- Filters and Applications: Pre-configured filters for Envoy proxies, WebAssembly filters, and complete application deployments.
- Meshery Designs: Share and reuse your own Meshery configurations, making it easier to collaborate and standardize your deployments.  
- Meshery Models: Share and reuse your own Meshery models, making it easier to collaborate and standardize your component library.

#### Why is the Catalog useful?

- Accelerated Development: Leverage existing patterns to jumpstart your projects and avoid reinventing the wheel.
- Community Knowledge: Benefit from the collective experience of the Layer5 community and industry best practices.  
- Standardization: Promote consistency and reduce errors by using predefined configurations.
- Collaboration: Share your own designs and contribute to the growing collection of patterns.

### How can you contribute to the Catalog?

You can contribute to the Catalog by creating high-quality starter templates and publishing designs for the community to use in various ways. You can also climb the leaderboard by having your designs cloned, downloaded, or viewed the most. Follow the instructions below to get started with your designs.

#### Create or Import a Design
Begin by creating a new design from scratch, using existing design patterns and templates from catalog:

**From Scratch**:

- Open the Designs panel, Select and arrange components from the Designer Dock on the Kanvas, and customize with connections, labels, and properties.
  <img src="./start-from-scratch.gif" />

**From a Template**:

- Start from a pre-built template or clone an existing design from the Catalog. This allows you to build on established designs for a quicker start.
  <img src="./catalog.gif" />

**Import a Design**: 

-   Access the Kanvas Designer and select the "Import" button in the left Designs panel. Import your own designs from local filesystem or from a remote URL directly into the Catalog. Upload a file or provide a URL for Docker Compose, Helm Charts, Meshery Designs or Kubernetes Manifests. Choose to either import as new or merge into current design that you have open in Kanvas.
<img src="/blog/2024/11-05-what-is-the-kanvas-catalog/import-design-gif.gif" />

Kanvas will convert these into a usable design based on their configurations.
   
<img src="./rendered-design.webp" />

#### Publish a Design
Make your designs accessible to others by publishing them in the Catalog:

- In the designs panel, locate your design and hover over it to access quick actions. Select the info button (marked with an "i") and add any necessary details for the review process, such as relevant technologies, descriptions, and considerations and click Publish button. Once approved by the Maintainers, your design becomes available to the broader community in Kanvas catalog.
  <img src="./start-from-scratch.gif" alt="Animated walkthrough of creating a design from scratch in the Kanvas Designer" />

**From a Template**:

- Start from a pre-built template or clone an existing design from the Catalog. This allows you to build on established designs for a quicker start.
  <img src="./catalog.gif" alt="Animated view of selecting and cloning templates from the Kanvas Catalog" />

**Import a Design**: 

-   Access the Kanvas Designer and select the "Import" button in the left Designs panel. Import your own designs from local filesystem or from a remote URL directly into the Catalog. Upload a file or provide a URL for Docker Compose, Helm Charts, Meshery Designs or Kubernetes Manifests. Choose to either import as new or merge into current design that you have open in Kanvas.
<img src="/blog/2024/11-05-what-is-the-kanvas-catalog/import-design-gif.gif" alt="Animated demonstration of importing a design into Kanvas from a local file or remote URL" />

Kanvas will convert these into a usable design based on their configurations.
   
<img src="./rendered-design.webp" alt="Rendered Kanvas design generated from imported infrastructure configurations" />

#### Publish a Design
Make your designs accessible to others by publishing them in the Catalog:

- In the designs panel, locate your design and hover over it to access quick actions. Select the info button (marked with an "i") and add any necessary details for the review process, such as relevant technologies, descriptions, and considerations and click Publish button. Once approved by the Maintainers, your design becomes available to the broader community in Kanvas catalog.
<img src="./publish-to-catalog.gif" alt="Animated demonstration of publishing a design from the Kanvas Designer to the Kanvas Catalog" />

#### Share your designs
Share your designs with your team members and effortlessly collaborate on designing and operating multi-cloud and Kubernetes native infrastructure with a seamless, built-in review mechanism.
