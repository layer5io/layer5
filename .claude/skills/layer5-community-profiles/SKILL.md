---
name: layer5-community-profiles
description: >-
  Use when adding, inactivating, or deleting Layer5 community member profiles
  (layer5.io/community/members) in layer5io/layer5.
version: 1.0.0
---

# Layer5 community member profiles

Profiles live in `src/collections/members/<slug>/` (an index.md or index.mdx plus a photo) in layer5io/layer5.

## Add

1. Add every person you're asked to add. Never skip someone because a field is missing, including a GitHub handle. Use whatever details the requester's source provides.
2. Photo: use the provided photo if there is one. Otherwise use the GitHub avatar (`https://github.com/<handle>.png`). If neither exists, use the site's default avatar.
3. Leave missing optional fields empty. Never invent bios, locations or roles.
4. Avoid slug collisions. If the slug already exists for a different person, suffix it, for example `-2`.
5. Before reporting anyone as skipped, check the source again in case it was updated.
6. Never copy credentials, tokens or other private data from the source into the repo, a PR or chat.

## Inactivate

Change only the frontmatter to `status: Inactive`. Report any `maintainer: yes` flag, but don't change it unless asked.

## Delete

Remove the profile folder (the md file plus the image). Search the repo, including the repository-overview `repo-data.js`, for links to that slug and fix them.

## Ship

Work in a Treehouse slot and write as the configured crew persona with a DCO sign-off that matches the author. Open one PR per request. It's a website PR, so admin-merge it once checks are green and report the PR URL and merge time in the same turn.
