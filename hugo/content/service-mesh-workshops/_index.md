---
title: "service-mesh-workshops"
# Headless on live: gatsby-node.js creates no page for this collection and the sitemap lists none of its URLs.
# Its documents are data only (listed through site.GetPage "/service-mesh-workshops"), so nothing here renders.
build:
  render: never
  list: local
cascade:
  build:
    render: never
    list: local
    publishResources: false
---
