---
title: Migration dashboard
description: Where the Gatsby to Hugo migration stands, generated from files in this repo.
layout: migration
url: /migration/
# Internal dashboard, not on live: kept out of search (partials/seo.html robots, partials/sitemap-urls.html).
robots: noindex
sitemap:
  disable: true
cascade:
  robots: noindex
  sitemap:
    disable: true
---
Each widget below is a shortcode that replaces a React component.

### Community calendar
{{< calendar >}}

### Topology
{{< topology name="meshery" height="300" >}}
