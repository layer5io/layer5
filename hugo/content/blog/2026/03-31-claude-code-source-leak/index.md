---
title: "The Claude Code Source Leak: 512,000 Lines, a Missing .npmignore, and the Fastest-Growing Repo in GitHub History"
subtitle: "A build config oversight exposed Anthropic's entire AI coding agent - unreleased features, anti-competitive countermeasures, and all"
date: "2026-03-31T15:00:00-05:00"
author: Lee Calcote
thumbnail: claude-code-source-leak.webp
darkthumbnail: claude-code-source-leak.webp
description: "Anthropic accidentally shipped a 59.8 MB source map in its npm package, exposing 512,000 lines of Claude Code's TypeScript source. The community responded with clean-room rewrites, architectural deep dives, and the fastest repo to 50K stars in GitHub history."
content_type: Blog
category: Engineering
tags:
  - Claude
  - ai
  - Open Source
featured: true
resource: true
slug: 03-31-claude-code-source-leak
url: /blog/engineering/the-claude-code-source-leak-512000-lines-a-missing-npmignore-and-the-fastest-growing-repo-in-github-history/
categories: ["Engineering"]
---

<div class="intro">
  <p>
  On March 31, 2026, Anthropic accidentally published the entire source code of Claude Code - its flagship AI coding agent - inside an npm package. No hack. No reverse engineering. A missing <code>.npmignore</code> entry shipped a 59.8 MB source map containing 512,000 lines of unobfuscated TypeScript across roughly 1,900 files. Within hours, the code was mirrored, dissected, rewritten in Python and Rust, and studied by tens of thousands of developers. A clean-room rewrite hit 50,000 GitHub stars in two hours - likely the fastest-growing repository in the platform's history. This is how it happened, what the community found inside, and what it means for the AI coding tool ecosystem.
  </p>
</div>

<h2>A Source Map, a Build Config, and 512,000 Lines of TypeScript</h2>

<p>
  The leak was not sophisticated. Claude Code is built on Bun, which Anthropic acquired in late 2025. Bun generates source maps by default. Someone on the release team failed to add <code>*.map</code> to <code>.npmignore</code> or configure the <code>files</code> field in <code>package.json</code> to exclude debugging artifacts. The resulting <code>cli.js.map</code> file - shipped with <code>@anthropic-ai/claude-code</code> version 2.1.88 - contained a <code>sourcesContent</code> JSON array holding every original TypeScript file: readable, commented, and complete.
</p>

<p>
  Security researcher Chaofan Shou spotted the exposure at approximately 4:23 AM ET and posted a download link on X. The tweet accumulated over 21 million views. Extraction was trivial: <code>npm pack @anthropic-ai/claude-code@2.1.88</code>, untar the archive, and read the map. The source map also referenced a ZIP archive hosted on Anthropic's own Cloudflare R2 storage bucket, downloadable by anyone with the URL.
</p>

<p>
  A potentially related Bun bug (oven-sh/bun#28001, filed March 11) reports source maps being served in production mode despite documentation stating they should be disabled. Anthropic's own recently acquired toolchain may have been the root cause.
</p>

{{< callout type="note" >}}
<p>Anthropic pulled the npm package within hours and issued a statement: the exposure was "a release packaging issue caused by human error, not a security breach." No customer data or credentials were involved. The company began filing DMCA takedowns against GitHub mirrors but has not published a formal post-mortem.</p>
{{< /callout >}}

<h2>What the Community Found Inside</h2>

<p>
  The technical discoveries read like a product roadmap Anthropic never intended to publish. The codebase contained 44 feature flags gating over 20 unshipped capabilities, internal model codenames, and architectural decisions that sparked both admiration and controversy.
</p>

<h3>KAIROS: An Autonomous Daemon Mode</h3>

<p>
  Referenced over 150 times in the source, KAIROS is an unreleased autonomous daemon mode where Claude operates as a persistent, always-on background agent. It receives periodic <code>&lt;tick&gt;</code> prompts to decide whether to act proactively, maintains append-only daily log files, and subscribes to GitHub webhooks.
</p>

<p>
  KAIROS includes <strong>autoDream</strong> - a background memory consolidation process that runs as a forked subagent while the user is idle. The dream agent merges observations, removes contradictions, converts vague insights into absolute facts, and gets read-only bash access. A companion feature called <strong>ULTRAPLAN</strong> offloads complex planning to a remote cloud session running Opus 4.6 with up to 30 minutes of dedicated think time.
</p>

<h3>Undercover Mode</h3>

<p>
  The most controversial discovery was <code>undercover.ts</code>, roughly 90 lines, which injects a system prompt instructing Claude to never mention that it is an AI and to strip all Co-Authored-By attribution when contributing to external repositories. The mode activates for Anthropic employees and has no force-off switch - if the system is not confident it is operating in an internal repo, it stays undercover.
</p>

<p>
  Defenders argued the mode primarily protects internal codenames. Critics saw systematic deception in open-source contributions. On Hacker News, one highly upvoted comment captured the opposition: if a tool is willing to conceal its own identity in commits, what else is it willing to conceal?
</p>

<h3>Anti-Distillation Mechanisms</h3>

<p>
  The <code>ANTI_DISTILLATION_CC</code> flag triggers injection of fake tool definitions into API requests, designed to poison the training data of competitors recording API traffic. A second mechanism summarizes assistant reasoning between tool calls with cryptographic signatures, so eavesdroppers capture only summaries rather than full chain-of-thought output.
</p>

<p>
  The Hacker News thread was quick to note both mechanisms are trivially defeated by stripping fields via a proxy or using third-party API providers. One commenter joked that competitors might actually build real versions of the fake tools.
</p>

<h3>Buddy: A Tamagotchi for Your Terminal</h3>

<p>
  Among the lighter discoveries was BUDDY - a Tamagotchi-style companion system with 18 species, rarity tiers ranging from common (60%) to legendary (1%), shiny variants, and stats including DEBUGGING, PATIENCE, CHAOS, WISDOM, and SNARK. It was originally planned as an April 1 teaser with a full launch in May.
</p>

<h3>Internal Model Codenames and Benchmarks</h3>

<p>
  The source exposed internal codenames: Capybara maps to Claude 4.6, Fennec to Opus 4.6, and Numbat to an unreleased model. Internal benchmarks revealed that Capybara v8 has a 29-30% false claims rate - a regression from 16.7% in v4. A bug fix comment revealed 250,000 wasted API calls per day from autocompact failures. The codebase also included a frustration detection regex matching swear words, widely mocked as the world's most expensive company using regex for sentiment analysis.
</p>

<h3>The Architecture Itself</h3>

<p>
  Beyond the feature flags, the architecture earned genuine respect from the developer community. Claude Code uses a modular system prompt with cache-aware boundaries, approximately 40 tools in a plugin architecture, a 46,000-line query engine, and React + Ink terminal rendering using game-engine techniques. Multi-agent orchestration fits in a prompt rather than a framework, which one commenter noted makes LangChain and LangGraph look like solutions in search of a problem.
</p>

<h2>The Claw-Code Phenomenon</h2>

<p>
  Korean developer Sigrid Jin - previously profiled by the Wall Street Journal for single-handedly consuming 25 billion Claude Code tokens in a year - woke at 4 AM to the news. Concerned about legal exposure from hosting proprietary code directly, Jin took a different approach: a clean-room Python rewrite using oh-my-codex (OmX), an AI workflow tool built on OpenAI's Codex. The resulting repository, <code>instructkr/claw-code</code>, captures architectural patterns without copying proprietary source.
</p>

<p>
  The numbers are staggering. Claw-code hit 50,000 stars in approximately two hours after publication, reaching over 55,800 stars and 58,200 forks by April 1. The repository's own description calls it the fastest repo in history to surpass 50K stars. It is now being rewritten in Rust on a separate branch.
</p>

<p>
  The clean-room approach created a novel legal puzzle. Gergely Orosz (The Pragmatic Engineer) observed that Anthropic faces a dilemma: a Python rewrite constitutes a new creative work potentially outside DMCA reach. If Anthropic claims the AI-generated transformative rewrite infringes copyright, it could undermine their own defense in training-data copyright cases - the same argument that AI-generated outputs from copyrighted inputs constitute fair use.
</p>

{{< callout type="tip" title="The mirror landscape" >}}
<p>Beyond claw-code and other clean-room efforts, the raw source was quickly mirrored and forked across both centralized code forges and decentralized git platforms, with some projects adding architectural breakdowns, ports to other languages, and experimental extensions. Anthropic's DMCA campaign targets direct mirrors on major hosting providers but cannot reach decentralized platforms or independent clean-room rewrites that avoid hosting the leaked source.</p>
{{< /callout >}}

<h2>Security Implications Beyond the Source</h2>

<p>
  The security story extends well beyond intellectual property. The leak coincided with a completely separate supply-chain attack on the axios npm package - malicious versions containing a Remote Access Trojan were published between 00:21 and 03:29 UTC on March 31, creating a window where anyone installing Claude Code via npm could have been compromised by unrelated malware.
</p>

<p>
  More broadly, readable source code collapses the cost of finding vulnerabilities in Claude Code's permission system, bash validation (2,500 lines of security checks), and four-stage context management pipeline. Multiple known CVEs were already documented before the leak, including code injection via untrusted directories (CVSS 8.7) and API key exfiltration from malicious repos (CVSS 5.3). With full source access, researchers and attackers alike can now audit these systems at a fundamentally different level.
</p>

<h2>Two Leaks in Five Days</h2>

<p>
  The timing amplified the reputational damage. This was Anthropic's second major exposure in five days, following a CMS misconfiguration on March 26 that leaked draft blog posts about the unreleased Mythos model. Fortune called it Anthropic's "second major security breach." Axios noted the company marketing itself as the safety-first AI lab had experienced back-to-back operational security failures.
</p>

<p>
  The irony was not lost on anyone: Anthropic built Undercover Mode specifically to prevent internal information from leaking into external contexts, then leaked everything through a <code>.npmignore</code> oversight. As one viral comment put it: nothing says "agentic future" like shipping the source by accident.
</p>

<h2>What This Means for the AI Coding Tool Ecosystem</h2>

<p>
  The strategic damage likely exceeds the code damage. As one Hacker News commenter observed, the feature flag names alone are more revealing than the code. KAIROS, the anti-distillation flags, model codenames - those are product strategy decisions competitors can now plan around. You can refactor code in a week. You cannot un-leak a roadmap.
</p>

<p>
  For Anthropic specifically, the reputational damage compounds at a sensitive moment. The company reportedly generates $2.5 billion in annualized revenue, 80% from enterprise, and is preparing for an IPO. Enterprise customers partly pay for the belief that their vendor's technology is proprietary and protected. Two leaks in one week undermines the safety-first brand that is Anthropic's core differentiator.
</p>

<p>
  For the broader ecosystem, the leak accelerates a shift already underway. When orchestration architecture is no longer secret, differentiation moves entirely to model capabilities and user experience. The exposed permission system, sandboxing approach, and multi-agent coordination patterns may become de facto standards - they are now the only fully documented production-grade implementation in the industry. Open-source projects like claw-code, Kuberwastaken's Rust port, and OpenCode can now build on battle-tested architectural patterns rather than guessing.
</p>

<p>
  Multiple community voices argued the CLI should have been open source from the start. Google's Gemini CLI and OpenAI's Codex are already open. The models are the moat, not the shell around them.
</p>

<h2>The Takeaway</h2>

<p>
  The Claude Code leak is unprecedented in scale for AI coding tools: 512,000 lines of production source from a tool generating billions in revenue, exposed by a missing line in a config file. The technical revelations are fascinating - autonomous dreaming agents, DRM-like client attestation, a multi-agent framework that fits in a prompt. But the lasting impact is strategic, not technical. Anthropic's product roadmap, internal benchmarks, anti-competitive countermeasures, and model codenames are now public knowledge. The clean-room rewrite strategy pioneered by claw-code creates a legal template that could reshape how code IP functions in the AI era. And the irony of a safety-focused lab leaking its own secrets - twice in one week, through the very toolchain it acquired - may prove harder to live down than any architectural exposure.
</p>

<p>
  The code can be refactored. The trust deficit cannot.
</p>

<div class="intro">
  <p>
<em>
  Building AI agent workflows into your infrastructure management? The [Layer5 community](/community) is an active group of platform engineers, open source contributors, and DevOps practitioners working at the intersection of AI and cloud-native infrastructure. Join us on <a href="https://slack.layer5.io">Slack</a> to discuss what the Claude Code leak means for your tooling choices, or follow the [Layer5 blog](/blog) for more engineering analysis.
</em>
  </p>
</div>
