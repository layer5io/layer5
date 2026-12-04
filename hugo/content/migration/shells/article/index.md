---
title: "Article shell: a blog-style post"
description: Demo of the article single shell with a theme-aware thumbnail, meta row, table of contents and edit link.
subtitle: The article single shell used by blog, news, resources, events, programs and careers
date: 2026-11-20
author: Layer5 Team
category: Community
layout: article
toc: true
thumbnail: kubernetes-new.webp
darkthumbnail: kubernetes-new-dark.webp
source_path: src/collections/blog/2023/02-03-validating-admission-controllers/index.mdx
---
The hero image above is a theme-aware pair: `thumbnail` shows in light mode and `darkthumbnail` in dark mode. Toggle the theme and it switches without a reload. Both are WebP `srcset`s with explicit `width` and `height`.

## Why a shared shell

Blog posts, news, resources and events share the same structure: a centered page header, Category / By / On metadata, a feature image and the content. Building it once keeps each Phase 3 collection issue small.

### Hooks

A section adds its own parts through `partials/hooks/<section>/<hook>.html` (`header`, `before-content`, `after-content`).

## Table of contents

Set `toc: true` to show "On this page" next to the content. It lists level 2 and 3 headings, as configured in `hugo.yaml`.

```bash
$ hugo --gc --minify
$ make verify-urls
```

## Edit link

The link at the bottom points at the `master` MDX source given by `source_path` until cutover.
