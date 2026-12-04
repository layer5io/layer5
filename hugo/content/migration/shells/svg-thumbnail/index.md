---
title: "Article shell: SVG thumbnail"
description: Demo of an SVG thumbnail (thumbnail_svg) passed through without processing.
date: 2026-11-18
author: Layer5 Team
layout: article
thumbnail_svg: software-engineer.svg
---
This page uses `thumbnail_svg`, like the careers collection. SVGs are not processed: the partial emits a plain `<img>` with `width` and `height` read from the SVG `viewBox`, so there is no layout shift.
