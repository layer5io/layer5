---
title: "Layer5 News"
# /news/feed.xml (gatsby-config.js gatsby-plugin-feed, "FEED 1: News"): the 20 newest news posts. The path is outside
# the /company/news/ section, so this page renders only the RSS output, at an explicit URL (layouts/news/feed.rss.xml).
type: news
layout: feed
url: /news/feed.xml
outputs: [rss]
sitemap:
  disable: true
build:
  list: never
---
