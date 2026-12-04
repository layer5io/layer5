---
title: "Why Claude Code Can't Find Your Tools"
subtitle: "Understanding non-interactive shells and the .zshenv fix"
date: 2026-03-09 10:00:00 -0530
author: Layer5 Team
thumbnail: claude-code-shell-path.webp
darkthumbnail: claude-code-shell-path.webp
description: "Claude Code runs in a non-interactive shell that never sources .zshrc. Learn why tools vanish and how moving PATH exports to .zshenv fixes it for good."
content_type: Blog
category: Engineering
tags:
  - Claude
  - ai
  - Open Source
featured: false
resource: true
slug: 03-09-why-claude-code-cant-find-your-tools
url: /blog/engineering/why-claude-code-cant-find-your-tools/
categories: ["Engineering"]
---

<div class="intro">
  <p>
  You type <code>gh pr list</code> in your terminal and it works perfectly. You ask Claude Code to do the same, and it replies: <em>"command not found: gh"</em>. Your Go toolchain, nvm, pyenv, Homebrew binaries — all invisible to the agent. This is not a bug in Claude Code. It is a fundamental property of how Unix shells start up, and once you understand it, the fix is a one-time, five-minute change.
  </p>
</div>

<h2>The Surprise</h2>

<p>
  AI coding assistants like Claude Code, Gemini, Copilot, Cline, Aider, and similar tools spawn child shell processes to run commands on your behalf. From where you sit, the terminal looks identical to the one you use every day. But the shell those tools launch is fundamentally different from the one you interact with — and that difference determines which startup files are read, which means it determines what is on your PATH.
</p>

<p>
  The result is a confusing experience: tools you have used for years are suddenly invisible to the agent trying to help you. The culprit is not your installation. It is the shell startup file hierarchy.
</p>

<h2>Zsh Startup Files and When They Are Sourced</h2>

<p>
  Zsh loads different configuration files depending on how it was launched. There are four main files, and they are read in this order:
</p>

<table>
  <thead>
<tr>
<th>File</th>
<th>Login shell</th>
<th>Interactive shell</th>
<th>Non-interactive shell</th>
</tr>
  </thead>
  <tbody>
<tr>
<td><code>{"~/.zshenv"}</code></td>
<td>Yes</td>
<td>Yes</td>
<td>Yes</td>
</tr>
<tr>
<td><code>{"~/.zprofile"}</code></td>
<td>Yes</td>
<td>No</td>
<td>No</td>
</tr>
<tr>
<td><code>{"~/.zshrc"}</code></td>
<td>No</td>
<td>Yes</td>
<td>No</td>
</tr>
<tr>
<td><code>{"~/.zlogin"}</code></td>
<td>Yes</td>
<td>No</td>
<td>No</td>
</tr>
  </tbody>
</table>

<p>
  The key column is the last one. A <em>non-interactive, non-login shell</em> — the kind that Claude Code spawns — sources <strong>only</strong> <code>{"~/.zshenv"}</code>. Everything else is skipped entirely.
</p>

<ul>
  <li>
<strong><code>{"~/.zshenv"}</code></strong> is sourced for every zsh invocation, no matter what. It is the right place for environment variables that must be available universally: <code>PATH</code>, <code>GOPATH</code>, <code>JAVA_HOME</code>, and similar exports.
  </li>
  <li>
<strong><code>{"~/.zprofile"}</code></strong> is sourced for login shells (e.g., when you open a new terminal window or SSH into a machine). Homebrew places its environment setup here on Apple Silicon Macs (<code>/opt/homebrew/bin/brew shellenv</code>), which is why Homebrew tools can also go missing.
  </li>
  <li>
<strong><code>{"~/.zshrc"}</code></strong> is sourced only for interactive shells — sessions where you type commands. This is where most developers put everything: aliases, prompt configuration, <code>nvm</code>, <code>pyenv</code>, <code>rbenv</code>, completions, and — critically — PATH customizations.
  </li>
  <li>
<strong><code>{"~/.zlogin"}</code></strong> is sourced after <code>{"~/.zshrc"}</code> for login shells. It is rarely used by developers directly.
  </li>
</ul>

{{< callout type="note" >}}
<p>A non-interactive, non-login shell sources only <code>{"~/.zshenv"}</code>. Everything in <code>{"~/.zshrc"}</code> is invisible to it — including every PATH export most developers have ever written.</p>
{{< /callout >}}

<h2>What PATH a Non-Interactive Shell Actually Sees</h2>

<p>
  You can observe this yourself. Run these two commands and compare the output:
</p>

```shell
# What a non-interactive shell sees
zsh -c 'echo $PATH'

# What your interactive shell sees
echo $PATH
```

<p>
  On a typical macOS developer machine, the non-interactive shell might produce something like:
</p>

```text
/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin
```

<p>
  While your interactive shell shows something far richer:
</p>

```text
/opt/homebrew/bin:/opt/homebrew/sbin:/Users/you/.nvm/versions/node/v20.11.0/bin:
/Users/you/go/bin:/Users/you/.local/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin
```

<p>
  All those extra paths — Homebrew, nvm, Go binaries — live in <code>{"~/.zshrc"}</code>, <code>{"~/.zprofile"}</code>, or in scripts those files source. A non-interactive shell never reads any of them.
</p>

<h2>Diagnosing the Problem</h2>

<p>
  Before changing anything, confirm the symptom. Use <code>zsh -c</code> to simulate what Claude Code sees:
</p>

```shell
# Does Claude Code's shell see the tool?
zsh -c 'which gh'
zsh -c 'which go'
zsh -c 'which node'

# Does your interactive shell see it?
zsh -i -c 'which gh'
zsh -i -c 'which go'
zsh -i -c 'which node'
```

<p>
  The <code>-i</code> flag forces an interactive shell, which sources <code>{"~/.zshrc"}</code>. If <code>zsh -c 'which gh'</code> prints <code>gh not found</code> but <code>zsh -i -c 'which gh'</code> prints the correct path, your PATH export is in <code>{"~/.zshrc"}</code> and you have confirmed the root cause.
</p>

{{< callout type="note" title="Quick diagnosis" >}}
<p>Run <code>zsh -c 'which gh'</code> (no <code>-i</code> flag). If this fails but <code>which gh</code> in your normal terminal works, your PATH is only set in <code>{"~/.zshrc"}</code>. Move the relevant exports to <code>{"~/.zshenv"}</code> to fix it.</p>
{{< /callout >}}

<h2>The Fix: Move PATH Exports to ~/.zshenv</h2>

<p>
  The solution is straightforward: any environment variable that must be visible to all processes — including non-interactive subshells — belongs in <code>{"~/.zshenv"}</code>, not <code>{"~/.zshrc"}</code>.
</p>

<p>
  Open (or create) <code>{"~/.zshenv"}</code> and add your PATH exports there:
</p>

```shell
# ~/.zshenv
# Sourced for every zsh invocation — interactive, login, and non-interactive alike

# Homebrew (Apple Silicon)
export PATH="/opt/homebrew/bin:/opt/homebrew/sbin:$PATH"

# Go
export GOPATH="$HOME/go"
export PATH="$GOPATH/bin:$PATH"

# Local binaries
export PATH="$HOME/.local/bin:$PATH"
```

<p>
  For tools that inject themselves via an eval expression in <code>{"~/.zshrc"}</code> — such as <code>nvm</code>, <code>pyenv</code>, or <code>rbenv</code> — you need to move or duplicate that initialization into <code>{"~/.zshenv"}</code> as well:
</p>

```shell
# ~/.zshenv — nvm initialization for non-interactive shells
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh" --no-use

# pyenv
export PYENV_ROOT="$HOME/.pyenv"
export PATH="$PYENV_ROOT/bin:$PATH"
eval "$(pyenv init --path)"
```

<p>
  Note the <code>--no-use</code> flag for nvm: it initializes nvm without switching to the default Node.js version, which speeds up shell startup for non-interactive contexts. Remove it if you want the default version active everywhere.
</p>

<p>
  After saving <code>{"~/.zshenv"}</code>, verify without restarting your terminal:
</p>

```shell
# Reload .zshenv in your current shell
source ~/.zshenv

# Confirm Claude Code's shell type now finds the tool
zsh -c 'which gh'
zsh -c 'which go'
zsh -c 'which node'
```

<h2>What to Keep in <code>{"~/.zshrc"}</code> vs <code>{"~/.zshenv"}</code></h2>

<p>
  Moving everything to <code>{"~/.zshenv"}</code> is not the right answer. Some configuration should stay in <code>{"~/.zshrc"}</code> because it only makes sense in interactive contexts or because it has side effects that slow down non-interactive shells unnecessarily.
</p>

{{< callout type="tip" title="Guiding principle" >}}
<p>If it is an environment variable that a program needs to find another program, it belongs in <code>{"~/.zshenv"}</code>. If it is a user-facing customization for your interactive terminal experience, it belongs in <code>{"~/.zshrc"}</code>.</p>
{{< /callout >}}

<p><strong>Keep in <code>{"~/.zshenv"}</code>:</strong></p>
<ul>
  <li><code>PATH</code> exports and modifications</li>
  <li><code>GOPATH</code>, <code>JAVA_HOME</code>, <code>PYTHONPATH</code>, <code>CARGO_HOME</code>, and similar tool-specific env vars</li>
  <li><code>NVM_DIR</code>, <code>PYENV_ROOT</code>, <code>RBENV_ROOT</code> and their <code>PATH</code> injections</li>
  <li><code>EDITOR</code>, <code>PAGER</code>, <code>LANG</code>, <code>LC_ALL</code></li>
</ul>

<p><strong>Keep in <code>{"~/.zshrc"}</code>:</strong></p>
<ul>
  <li>Shell aliases (<code>alias ll='ls -la'</code>)</li>
  <li>Prompt configuration (Starship, Powerlevel10k, oh-my-zsh)</li>
  <li>Tab completion setup</li>
  <li>Shell functions for interactive use</li>
  <li>History settings</li>
  <li><code>zsh</code> plugins and plugin managers</li>
  <li>Anything that prints output (welcome messages, <code>neofetch</code>, etc.)</li>
</ul>

<h2>The Broader Pattern: Any Tool That Spawns Subshells</h2>

<p>
  Claude Code is not unique here. This same behavior affects any process that spawns a child shell without the <code>-i</code> or <code>-l</code> flags:
</p>

<ul>
  <li>CI/CD pipelines (GitHub Actions, GitLab CI) run commands in non-interactive shells. This is why you often see pipelines that explicitly <code>source ~/.shellrc</code> or set up PATH at the top of every job.</li>
  <li>Cron jobs run in minimal environments with almost no PATH set.</li>
  <li>VS Code integrated terminal tasks and <code>launch.json</code> configurations may use non-interactive shells depending on the operating system and configuration.</li>
  <li>SSH remote command execution (<code>ssh host 'command'</code>) uses a non-interactive shell unless you pass <code>-t</code> to force a TTY.</li>
  <li>Make and other build systems that shell out to run commands.</li>
  <li>Docker <code>RUN</code> instructions in Dockerfiles.</li>
</ul>

<p>
  If you have ever fixed a <em>works on my machine</em> problem by adding <code>export PATH=...</code> to a CI configuration or a Dockerfile, you have already solved the same class of problem. The <code>{"~/.zshenv"}</code> fix is just the developer workstation equivalent.
</p>

{{< callout type="tip" >}}
<p>If a command works in your terminal but fails in a script, a CI job, or an AI agent, the first question to ask is: which startup files does this shell read?</p>
{{< /callout >}}

<h2>Putting It Together: A Minimal <code>{"~/.zshenv"}</code> Template</h2>

<p>
  Here is a starting point for a <code>{"~/.zshenv"}</code> that covers the most common developer tools on macOS. Adjust paths to match your actual installations:
</p>

```shell
# ~/.zshenv
# Sourced for ALL zsh shells — interactive, login, and non-interactive.
# Keep this file fast and free of output-producing commands.

# Homebrew (Apple Silicon Mac — change to /usr/local for Intel)
if [[ -x /opt/homebrew/bin/brew ]]; then
  eval "$(/opt/homebrew/bin/brew shellenv)"
fi

# Go
export GOPATH="$HOME/go"
export PATH="$GOPATH/bin:$PATH"

# Rust / Cargo
export PATH="$HOME/.cargo/bin:$PATH"

# Local user binaries
export PATH="$HOME/.local/bin:$PATH"

# nvm (initialize without switching to default version)
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh" --no-use

# pyenv
if command -v pyenv &>/dev/null || [[ -d "$HOME/.pyenv" ]]; then
  export PYENV_ROOT="$HOME/.pyenv"
  export PATH="$PYENV_ROOT/bin:$PATH"
  eval "$(pyenv init --path)"
fi

# Editor and locale
export EDITOR="vim"
export LANG="en_US.UTF-8"
export LC_ALL="en_US.UTF-8"
```

<p>
  With this in place, restart Claude Code (or any tool that spawns subshells) and run your verification.
</p>

```shell
zsh -c 'which gh && which go && which node'
```

<p>
  All three should now resolve to their correct paths.
</p>

<h2>Summary</h2>

<p>
  The <em>command not found</em> error in Claude Code and similar AI coding assistants is a shell startup file problem, not a tool installation problem. Zsh only sources <code>{"~/.zshenv"}</code> for non-interactive, non-login shells. Everything most developers have placed in <code>{"~/.zshrc"}</code> — including PATH exports, version manager initializations, and tool-specific environment variables — is invisible to those shells.
</p>

<p>
  The fix is permanent and simple:
</p>

<ol>
  <li>Move PATH exports and tool-specific environment variables to <code>{"~/.zshenv"}</code>.</li>
  <li>Verify with <code>zsh -c 'which &lt;tool&gt;'</code> before and after.</li>
  <li>Keep interactive customizations (aliases, prompt, completions) in <code>{"~/.zshrc"}</code>.</li>
</ol>

<p>
  The same fix benefits CI pipelines, cron jobs, Makefiles, Docker builds, and any other context where commands run in a non-interactive shell environment.
</p>

<div class="intro">
  <p>
<em>
  Exploring AI-assisted development workflows and developer tooling? The [Layer5 community](/community) is an active group of platform engineers, open source contributors, and DevOps practitioners. Join us on <a href="https://slack.layer5.io">Slack</a> to share what you are building and get help when you hit walls like this one. You can also follow the [Layer5 blog](/blog) for more practical engineering posts.
</em>
  </p>
</div>
