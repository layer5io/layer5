---
title: "Redirect to /sitemap-index.xml"
# /sitemap.xml → /sitemap-index.xml, as on live (src/utils/redirects.yaml; GitHub Pages serves /sitemap.xml/index.html
# for /sitemap.xml with a 301 to /sitemap.xml/). scripts/generate-redirects.mjs skips this entry: its stub would be
# written to the file /sitemap.xml, so it lives here at /sitemap.xml/ instead.
url: "/sitemap.xml/"
target: "/sitemap-index.xml"
layout: "redirect"
outputs:
  - HTML
sitemap:
  disable: true
build:
  list: never
---
