# Facts delta: Claude Code 2.1.346 → 2.1.354, OpenSpec 2.4.1 → 2.4.2

Prepared 2026-12-22 for the course update. It lists what changed since the lessons were checked (2026-12-14), the exact patches to apply, and the text to append to the fact sheets. Nothing in `content/` or the fact sheets was edited.

Method: read every changelog entry from 2.1.347 to 2.1.354 (raw `CHANGELOG.md`), the OpenSpec GitHub releases and `CHANGELOG.md` after 2.4.1, and these current docs pages (fetched 2026-12-22 as `.md` from code.claude.com/docs/en/): model-config, fast-mode, sub-agents, skills, memory, permissions, permission-modes, auto-mode-config, sandboxing, sandbox-setup, settings-reference, hooks, interactive-mode, keybindings, commands, code-review-local, mcp, env-vars, headless, goal, github-actions. Each patch was then grepped against the content files to confirm that its "old" text appears exactly once.

---

## Current versions

| Tool | Version | Released | Source |
|---|---|---|---|
| Claude Code | **2.1.354** (npm `latest`) | 2026-12-21 | https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md (top entry); npm registry `@anthropic-ai/claude-code` dist-tags. Local `claude --version` = 2.1.354 |
| Claude Code `stable` channel | 2.1.352 | 2026-12-17 | npm dist-tags |
| Claude Code `next` | 2.1.355 | (pre-release, no changelog entry yet) | npm dist-tags. Not covered here |
| OpenSpec | **2.4.2** (npm `latest`) | 2026-12-21 | https://github.com/Fission-AI/OpenSpec/releases/tag/v2.4.2 ; npm `@fission-ai/openspec` |

Claude Code releases in the window: 2.1.347 (Dec 14), 2.1.348 (Dec 15), 2.1.349, 2.1.350, 2.1.351 (Dec 16; 350 and 351 are "Bug fixes and reliability improvements" only), 2.1.352 (Dec 17), 2.1.353 (Dec 18), 2.1.354 (Dec 21).

---

## Changes that affect the course

### C1. Opus 5.6 and Sonnet 5.6 are the new defaults (biggest change)
- **What changed:** `opus` and `sonnet` now resolve to Opus 5.6 (`claude-opus-5-6`) and Sonnet 5.6 (`claude-sonnet-5-6`) on the Anthropic API, Claude Platform on AWS, Claude Models on Google Cloud, Bedrock (most regions) and Agent Platform/Foundry. Default model: Opus 5.6 for Pro, Max, Ultra, Team, Anthropic API, Claude Platform on AWS, Google Cloud and Bedrock; **Enterprise stays on Opus 5.5** until an admin allows 5.6; **Foundry defaults to Sonnet 5.6**; a `claude setup-token` token on a machine with no saved login (such as CI) defaults to Sonnet 5.6. Both have a 1M-token context window (Opus $4/$20, Sonnet $2/$10 per MTok, per the changelog). Opus 5.5/Sonnet 5.5 picks saved to your account move to 5.6; full model IDs in settings stay. Bedrock keeps an older Opus and Sonnet in the EU, Japan and Australia while those regions have no 5.6 profile. `haiku` stays Haiku 5.5 on the Anthropic API, Haiku 4.5 on cloud providers. `fable` stays Fable 5.2. Pin with a full ID (`claude-opus-5-5`) or `ANTHROPIC_DEFAULT_OPUS_MODEL`.
- **Version:** 2.1.354
- **Sources:** changelog 2.1.354; https://code.claude.com/docs/en/model-config (alias table, "Default model setting" table, "Aliases update over time")
- **Affects:** m2-6 (alias table, provider paragraph, model ID example, choosing table, recap); core-facts §0 and §6.

### C2. Effort: default still `medium`; saved levels are per model and don't carry over to 5.6; Shift+Up/Down shortcut
- **What changed:** Opus 5.6 and Sonnet 5.6 default to `medium` effort. A level or auto-compact window saved for Opus 5.5 or Sonnet 5.5 doesn't carry over (2.1.354). `/effort` saves the level per model under `modelSettings`; a top-level `effortLevel` in **user** settings is ignored for Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.2 and newer (it still works in project, local, managed and `--settings`). `Shift+Up` / `Shift+Down` (or `Ctrl+X` then `=` / `-`) move effort one level for the current session. That shortcut already existed on the Anthropic API (v2.1.311+); 2.1.354 extends it to cloud providers (newest models only). It isn't available on the Claude apps gateway.
- **Version:** 2.1.354 (cloud shortcut, no carry-over); docs state the per-model saving and the user-settings rule.
- **Sources:** changelog 2.1.354; https://code.claude.com/docs/en/model-config ("Adjust effort level", "Change the effort level with keyboard shortcuts"); https://code.claude.com/docs/en/settings-reference (`effortLevel`, `modelSettings`); https://code.claude.com/docs/en/interactive-mode (shortcut table); https://code.claude.com/docs/en/keybindings (`chat:increaseEffort`, `chat:decreaseEffort`)
- **Affects:** m2-6 (effort paragraph, `effortLevel` sentence, thinking-toggle note), m2-7 shortcut table, cheatsheet shortcut table; core-facts §3, §6.

### C3. Fast mode is not generally available for Opus 5.6
- **What changed:** On the Anthropic API, including subscription plans, Opus 5.6 has no general fast mode. With fast mode on, new terminal, VS Code and SDK sessions start on **Opus 5.5** at fast-mode pricing. If you select Opus 5.6, it runs at standard speed even though `/fast` shows ON (`/model claude-opus-5-5` to get fast mode back). Background sessions don't switch, so they run Opus 5.6 at standard speed. Fast mode for Opus 5.6 exists on Google Cloud's Agent Platform and Claude Models on Google Cloud ($8/$40 there). Pricing for Opus 5.5 ($8/$40), Fable 5.2 ($16/$80) and Opus 5 ($10/$50) is unchanged. Still unavailable on Bedrock, Foundry and Claude Platform on AWS.
- **Version:** 2.1.354
- **Sources:** changelog 2.1.354; https://code.claude.com/docs/en/fast-mode ("Opus 5.6 and fast mode", cost table, Requirements)
- **Affects:** m2-6 fast-mode list; core-facts §0, §6.

### C4. Concurrent subagent limit raised from 20 to 64
- **What changed:** The default limit is now 64 subagents at once, or 32 on machines with 4 GB of memory or less. `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` still overrides it. 2.1.354 also fixed Claude stopping to ask when you request more subagents than can run; it now starts the rest as others finish.
- **Version:** 2.1.349
- **Sources:** changelog 2.1.349, 2.1.354; https://code.claude.com/docs/en/sub-agents ("Concurrent subagent limit"); https://code.claude.com/docs/en/env-vars (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`)
- **Affects:** m7-2 ("At least 20 can run at once by default"); extensions-facts §1 ("At least 20 can run at once by default").

### C5. `CLAUDE_CONFIG_DIR` (breaking): `~/.claude` instructions stop loading when it's set
- **What changed:** With `CLAUDE_CONFIG_DIR` set, `~/.claude/CLAUDE.md` and `~/.claude/rules` stop loading. To keep them, add `@~/.claude/CLAUDE.md` to `$CLAUDE_CONFIG_DIR/CLAUDE.md` and symlink its `rules` folder to `~/.claude/rules`. Also (2.1.352): Claude Code warns at startup if the value starts with `~`, because a literal `~` isn't expanded (each project then gets its own config folder). This happens when the value comes from settings `env` or quoting, not from a normal shell prefix assignment. The docs say to write an absolute path in settings `env`.
- **Version:** 2.1.347 (breaking); 2.1.352 (`~` warning)
- **Sources:** changelog 2.1.347, 2.1.352; https://code.claude.com/docs/en/memory (troubleshooting list; rules section); https://code.claude.com/docs/en/env-vars (settings `env` note)
- **Affects:** m1/m2 install lesson tip in content/m02.html (separate accounts alias), m16 (`CLAUDE_CONFIG_DIR` paragraph); core-facts §1 and §11.

### C6. Skills from MCP servers are generally available
- **What changed:** An MCP server (your own, a plugin's, or a claude.ai connector) can provide skills alongside its tools. They are named `<server>:<skill>` and run as `/<server>:<skill>`, for example `/docs:pdf report.pdf`. In Manual or acceptEdits mode you approve each load; in auto mode the classifier decides. Permission rules: `Skill(mcp__docs__*)` (deny/ask/allow), `Skill(docs:pdf)`. They are on with Pro/Max/Ultra `/login`, and off on Team/Enterprise until the organization turns them on; they become on by default for Team and Enterprise on January 21, 2027. On cloud providers an admin must turn them on (`disableDirectMcpSkills: false`, 2.1.347).
- **Version:** 2.1.353 (GA); 2.1.347 (cloud providers, claude.ai connector skills)
- **Sources:** changelog 2.1.347, 2.1.353; https://code.claude.com/docs/en/mcp ("Use skills from MCP servers")
- **Affects:** m10-1 (MCP vs skills section); extensions-facts §5 (MCP).

### C7. Auto memory: `MEMORY.md` is no longer presented as instructions to follow exactly
- **What changed:** "Changed auto memory so that `MEMORY.md` is no longer presented to Claude as instructions it must follow exactly; put strict rules in `CLAUDE.md`." 2.1.354 also added a startup warning and a `/status` line when `MEMORY.md` exceeds the 200-line or 25 KB load limit.
- **Version:** 2.1.348; 2.1.354 (warning)
- **Sources:** changelog 2.1.348, 2.1.354; https://code.claude.com/docs/en/memory (200 lines / 25KB)
- **Affects:** m5-x auto memory paragraph (content/m05.html); core-facts §8.

### C8. OpenSpec 2.4.2: shorter Explore skill
- **What changed:** The Explore skill is less than half its previous length (about 1,400 words instead of 3,300). Steps for creating a change and for un-initialized projects moved to reference files that load on demand. Explore still writes no code and asks before writing planning files. Run `openspec update` after upgrading. No commands, flags or file layouts changed.
- **Version:** OpenSpec 2.4.2 (2026-12-21)
- **Sources:** https://github.com/Fission-AI/OpenSpec/releases/tag/v2.4.2 ; OpenSpec `CHANGELOG.md`
- **Affects:** m11 version table ("2.4.1 at the time of writing"), cheatsheet lead; sdd-parallel-facts header and version table. Lesson text about `/openspec-explore` stays correct.

### C9. Smaller changes worth recording (fact sheets only, no lesson patch)
- **`UserPromptSubmit` hook input gains `attachments`** (2.1.348): images and documents sent with the prompt, each with `type` (`image`/`document`), optional `media_type` and a saved image's `file_path`. Source: hooks docs ("UserPromptSubmit input"), changelog 2.1.348.
- **`claude -p --output-format json` gains `earlier_results`** (2.1.353): when background work starts another turn, `result` holds only the last turn's text and `earlier_results` lists earlier answers, oldest first. Source: https://code.claude.com/docs/en/headless . Affects scripts like m12's `jq -r '.result'` only when background work is involved.
- **`sandbox.filesystem.ask`** (2.1.354): paths that sandboxed commands can't use until you approve them on a prompt. Entries are strings or `{path, access: "write", reason, yesLasts: "session"}`. Source: https://code.claude.com/docs/en/settings-reference#sandbox-filesystem-ask .
- **Sandbox network prompt** (2.1.349): a command to a site you haven't allowed now fails at once, and a card asks after the turn. `Ctrl+X O` allows the site for this session, `Ctrl+X Y` always allows it, and Claude retries. `Ctrl+X D` (2.1.353) denies it and moves on. Source: changelog. The docs still describe it generically ("can bring up the Network request outside of sandbox prompt"), which matches the lesson's "can prompt".
- **Auto mode block prompt** (2.1.347): when Claude stops after auto mode blocked an action, a prompt lets you allow it. `Ctrl+X Y` always allows it (adds a rule for a shell command), `Ctrl+X O` allows it once. Source: changelog 2.1.347; https://code.claude.com/docs/en/keybindings (`permissionPrompt:allowBlocked`, `permissionPrompt:allowBlockedOnce`); https://code.claude.com/docs/en/auto-mode-config ("Review denials").
- **`/code-review`** (2.1.347/2.1.348/2.1.352): below `max` effort on Fable and Opus 5.5 or later, it hides nits and pre-existing bugs (terminal, cloud, and from 2.1.347 also `claude -p` and the SDK). Show them with `--include-nits` / `--include-pre-existing`. Findings about security or `REVIEW.md` are labeled, and the "Important" label is gone. With no target, it reviews only the current branch of a Graphite or git-town stack. Source: https://code.claude.com/docs/en/code-review-local ; changelog.
- **`/eval-builder`** (2.1.347, beta on paid plans): tests `/code-review` on your repository's past pull requests and whether a `REVIEW.md` change helps. Source: https://code.claude.com/docs/en/commands .
- **`rm` guard** (2.1.347): on macOS, Linux and WSL, Claude Code refuses to `rm` your home folder, the whole disk or a top-level system folder, even in a script (not on self-hosted runners). Source: changelog.
- **Breaking (2.1.347): Agent SDK apps and Claude Code GitHub Actions**: read-only Bash commands that use shell syntax such as `$` or brackets now need the app's permission or a `Bash` allow rule. Source: changelog only (not in github-actions docs).
- **`disableAllHooks`, `disableSkillShellExecution`, `"skipWebFetchPreflight": false` in user settings now win over a project's `.claude/settings.json`** (not over `settings.local.json`) (2.1.353). Source: changelog.
- **`mcp_tool` hooks** (2.1.353, 2.1.354): when their server restarts or the connection keeps dropping, they now retry, so they may run twice, instead of blocking. `"onFailure": "block"` blocks if the retry fails, and `"onFailure": "continue"` lets the action go ahead. Source: changelog; https://code.claude.com/docs/en/hooks (`onFailure` accepts `"continue"` or `"block"`).
- **`/remote-control <message>`** turns Remote Control on and sends the message; `/remote-control off` turns it off; name the session with `/rename` (2.1.347). Source: changelog.
- **MCP event subscriptions** (2.1.349, opt-in beta on Pro/Max/Ultra): Claude can subscribe to server events, such as a finished build, and start working when one arrives. Not available in `bypassPermissions` or `dontAsk`. Source: https://code.claude.com/docs/en/mcp ("Subscribe to events from an MCP server").
- **`CLAUDE_CODE_WEB_SEARCH_MODEL`** (2.1.349): chooses the model for WebSearch. Source: env-vars docs.
- **Skill `$N` arguments** (2.1.347): `$N` is now one digit (use `$ARGUMENTS[10]` for later ones), and `$N` written after one or two capitals, such as `ID$1`, stays literal. Source: changelog only; the skills docs don't state the one-digit rule. Lessons use only `$0`/`$1` and are unaffected.
- **Plan mode** asks you more often before it plans when the request is unclear (2.1.347). Source: changelog.
- **Opus 5.6 requires data retention** unless your organization is confirmed for zero data retention with it; set `ANTHROPIC_DEFAULT_OPUS_MODEL` to stay on Opus 5.5 (2.1.354). Source: changelog; model-config links the ZDR page.

---

## Patches

Apply in order. Each "old" block was checked to appear exactly once in its file (as of commit e05c9ba). HTML conventions follow WRITING.md: no new callouts were added, so every lesson stays within the three-callout limit.

### P1. content/m02.html: `default` alias row
Source: https://code.claude.com/docs/en/model-config (Default model setting table)
Old:
```html
      <tr><td><code>default</code></td><td>Your account's default: Opus 5.5 on most providers</td><td>Leaving it to the default</td></tr>
```
New:
```html
      <tr><td><code>default</code></td><td>Your account's default: Opus 5.6 on most plans and providers (Opus 5.5 on Enterprise until an admin allows 5.6)</td><td>Leaving it to the default</td></tr>
```

### P2. content/m02.html: `opus` alias row
Source: https://code.claude.com/docs/en/model-config (alias table: Anthropic API `opus` = Opus 5.6)
Old:
```html
      <tr><td><code>opus</code> (also <code>best</code>)</td><td>Opus 5.5</td>
```
New:
```html
      <tr><td><code>opus</code> (also <code>best</code>)</td><td>Opus 5.6</td>
```

### P3. content/m02.html: `sonnet` alias row
Source: https://code.claude.com/docs/en/model-config (alias table: Anthropic API `sonnet` = Sonnet 5.6)
Old:
```html
      <tr><td><code>sonnet</code></td><td>Sonnet 5.5</td>
```
New:
```html
      <tr><td><code>sonnet</code></td><td>Sonnet 5.6</td>
```

### P4. content/m02.html: provider differences and 1M variants
Source: https://code.claude.com/docs/en/model-config (alias table, `sonnet[1m]`/`opus[1m]` rows, Default model setting table); changelog 2.1.354 (Bedrock EU/Japan/Australia; 1M context)
Old:
```html
  <p>On other providers some aliases resolve differently; for example, Microsoft Foundry defaults to Sonnet 5.5, and <code>sonnet</code> and <code>haiku</code> point to older versions on some cloud providers. <code>/status</code> shows which model you're actually running. There are also 1M-token context variants such as <code>sonnet[1m]</code> and <code>opus[1m]</code>.</p>
```
New:
```html
  <p>On other providers some aliases resolve differently; for example, Microsoft Foundry defaults to Sonnet 5.6, <code>haiku</code> points to Haiku 4.5 on cloud providers, and Amazon Bedrock keeps an older Opus and Sonnet in regions that don't have 5.6 yet. <code>/status</code> shows which model you're actually running. The 1M-token context variants such as <code>sonnet[1m]</code> and <code>opus[1m]</code> only matter on older models; Opus 5.6 and Sonnet 5.6 already have a 1M-token window.</p>
```

### P5. content/m02.html: pinning a version (new paragraph after the switching example)
Source: https://code.claude.com/docs/en/model-config ("Aliases update over time. To pin a model version, use its full name, such as `claude-opus-5-5`, or set the alias's environment variable, such as `ANTHROPIC_DEFAULT_OPUS_MODEL`"); changelog 2.1.354 ("Changed Opus 5.5 and Sonnet 5.5 picks saved to your account to move to 5.6 … model IDs in settings stay. To go back, use `/model claude-opus-5-5`")
Old:
```html
claude --model claude-opus-5-5    # a full model ID also works</code></pre>
```
New:
```html
claude --model claude-opus-5-5    # a full model ID pins that version</code></pre>
  <p>Aliases move when new models ship. In version 2.1.354, <code>opus</code> and <code>sonnet</code> moved from 5.5 to 5.6, and Opus 5.5 or Sonnet 5.5 picks saved to your account moved with them. To stay on a version, use its full ID, such as <code>/model claude-opus-5-5</code>, or set <code>ANTHROPIC_DEFAULT_OPUS_MODEL</code>.</p>
```

### P6. content/m02.html: which models default to medium effort
Source: https://code.claude.com/docs/en/model-config (effort levels table; "The model's default effort: `medium`: Fable 5.2, Opus 5.5 and later, Sonnet 5.5 and later, and Haiku 5.5")
Old:
```html
Opus 5.5, Sonnet 5.5, Haiku 5.5 and Fable 5.2 support <code>low</code>, <code>medium</code>, <code>high</code>, <code>xhigh</code> and <code>max</code>, and default to <code>medium</code>.</p>
```
New:
```html
Opus 5.5 and later, Sonnet 5.5 and later, Haiku 5.5 and Fable 5.2 support <code>low</code>, <code>medium</code>, <code>high</code>, <code>xhigh</code> and <code>max</code>, and default to <code>medium</code>.</p>
```

### P7. content/m02.html: effort shortcut, per-model saving, `effortLevel` scope
Source: https://code.claude.com/docs/en/model-config ("Set the effort level", "Change the effort level with keyboard shortcuts", "Claude Code saves the level per model, under the `modelSettings` key"); https://code.claude.com/docs/en/settings-reference#effortlevel ("In your user settings file … Claude Code ignores this key for Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.2, and newer models"); changelog 2.1.354 ("a level … you saved for Opus 5.5 or Sonnet 5.5 doesn't carry over")
Old:
```html
  <p>In the <code>/model</code> picker, the left and right arrows adjust effort too. You can save a default with the <code>effortLevel</code> setting, which accepts <code>low</code> through <code>xhigh</code> but not <code>max</code>.</p>
```
New:
```html
  <p>In the <code>/model</code> picker, the left and right arrows adjust effort too, and at the prompt <code>Shift+Up</code> / <code>Shift+Down</code> move one level up or down for the current session. In terminals that don't pass those keys, such as Apple Terminal, press <code>Ctrl+X</code> then <code>=</code> or <code>-</code>. A level you save with <code>/effort</code> is stored per model, so a level saved for Opus 5.5 doesn't carry over to Opus 5.6. The <code>effortLevel</code> setting, which accepts <code>low</code> through <code>xhigh</code> but not <code>max</code>, sets a default in project, local or managed settings; in your user settings it's ignored for the 5.5 models, Fable 5.2 and newer.</p>
```

### P8. content/m02.html: thinking-toggle note covers 5.6
Source: https://code.claude.com/docs/en/model-config ("You can't turn thinking off on Opus 5.5 and later, Sonnet 5.5 and later, Haiku 5.5, or the Fable models")
Old:
```html
thinking toggle has no effect on the 5.5 models or Fable, where effort controls thinking instead.</p></div>
```
New:
```html
thinking toggle has no effect on Opus and Sonnet 5.5 or later, Haiku 5.5 or Fable, where effort controls thinking instead.</p></div>
```

### P9. content/m02.html: fast mode and Opus 5.6 (new list item)
Source: https://code.claude.com/docs/en/fast-mode ("Opus 5.6 and fast mode"); changelog 2.1.354
Old:
```html
    <li>It isn't available on Amazon Bedrock, Microsoft Foundry or Claude Platform on AWS.</li>
```
New:
```html
    <li>It isn't available on Amazon Bedrock, Microsoft Foundry or Claude Platform on AWS.</li>
    <li>On the Anthropic API, including subscription plans, Opus 5.6 has no general fast mode. With fast mode on, new sessions start on Opus 5.5 at fast-mode prices; if you pick Opus 5.6, it runs at standard speed even though <code>/fast</code> shows ON.</li>
```

### P10. content/m02.html: choosing table
Source: https://code.claude.com/docs/en/model-config (Default model setting table)
Old:
```html
<td>Default model (Opus 5.5) at medium effort</td>
```
New:
```html
<td>Default model (Opus 5.6) at medium effort</td>
```

### P11. content/m02.html: recap
Source: same as P10
Old:
```html
    <li>Pick models by alias: <code>opus</code> (Opus 5.5, the default),
```
New:
```html
    <li>Pick models by alias: <code>opus</code> (Opus 5.6, the default),
```

### P12. content/m02.html: shortcut table in lesson 2.7 (new row)
Source: https://code.claude.com/docs/en/interactive-mode (keyboard shortcuts table: "`Shift+Up` / `Shift+Down`, or `Ctrl+X` then `=` / `-` | Change effort level")
Old:
```html
      <tr><td><code>Option+O</code> / <code>Alt+O</code></td><td>Toggle fast mode</td></tr>
```
New:
```html
      <tr><td><code>Option+O</code> / <code>Alt+O</code></td><td>Toggle fast mode</td></tr>
      <tr><td><code>Shift+Up</code> / <code>Shift+Down</code></td><td>Raise or lower the effort level for this session</td></tr>
```

### P13. content/m02.html: separate-accounts tip and the 2.1.347 `CLAUDE_CONFIG_DIR` change
Source: https://code.claude.com/docs/en/memory ("If you set `CLAUDE_CONFIG_DIR`, instruction files in `~/.claude` can stop loading in v2.1.347 or later. To keep your existing `CLAUDE.md` file loading, add `@~/.claude/CLAUDE.md` to `$CLAUDE_CONFIG_DIR/CLAUDE.md`"); changelog 2.1.347
Old:
```html
  <div class="tip"><p>Need separate work and personal accounts? Give each its own config directory: <code>alias claude-work='CLAUDE_CONFIG_DIR=~/.claude-work claude'</code>.</p></div>
```
New:
```html
  <div class="tip"><p>Need separate work and personal accounts? Give each its own config directory: <code>alias claude-work='CLAUDE_CONFIG_DIR=~/.claude-work claude'</code>. Since version 2.1.347, a session with <code>CLAUDE_CONFIG_DIR</code> set doesn't load your <code>~/.claude</code> instructions, so add the line <code>@~/.claude/CLAUDE.md</code> to the new directory's <code>CLAUDE.md</code> if you want them in both.</p></div>
```

### P14. content/m07.html: concurrent subagent limit
Source: https://code.claude.com/docs/en/sub-agents ("Concurrent subagent limit": 64, or 32 with 4 GB or less, from v2.1.349); changelog 2.1.349
Old:
```html
At least 20 can run at once by default.</li>
```
New:
```html
By default up to 64 can run at once, or 32 on a machine with 4 GB of memory or less; <code>CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS</code> changes the limit.</li>
```

### P15. content/m10.html: MCP servers can ship skills (lesson 10.1)
Source: https://code.claude.com/docs/en/mcp ("Use skills from MCP servers", "Find and call MCP skills by name", "Approvals for MCP skills"); changelog 2.1.353 ("Skills from MCP servers are now generally available")
Old:
```html
They combine well: a skill can describe your team's process for triaging errors, and call tools from an error-tracker MCP server to do it.</p>
```
New:
```html
They combine well: a skill can describe your team's process for triaging errors, and call tools from an error-tracker MCP server to do it.</p>
  <p>A server can also ship skills of its own, generally available since version 2.1.353. They're named <code>&lt;server&gt;:&lt;skill&gt;</code> and run like commands, such as <code>/docs:pdf report.pdf</code> for a <code>pdf</code> skill on a server named <code>docs</code>. In manual mode you approve each one before it loads; in auto mode the classifier decides. On Team and Enterprise plans they stay off until your organization turns them on.</p>
```

### P16. content/m05.html: auto memory isn't for strict rules
Source: changelog 2.1.348 ("Changed auto memory so that `MEMORY.md` is no longer presented to Claude as instructions it must follow exactly; put strict rules in `CLAUDE.md`")
Old:
```html
Anything the whole team needs belongs in the project CLAUDE.md instead. <a href="#m5-4">Lesson 5.4</a> covers how to steer what goes where.</p>
```
New:
```html
Anything the whole team needs belongs in the project CLAUDE.md instead, and so does any rule Claude must follow: since version 2.1.348, <code>MEMORY.md</code> is no longer presented to Claude as instructions it must follow exactly. <a href="#m5-4">Lesson 5.4</a> covers how to steer what goes where.</p>
```

### P17. content/m16.html: `CLAUDE_CONFIG_DIR` caveat in the troubleshooting lesson
Source: https://code.claude.com/docs/en/memory (troubleshooting list); changelog 2.1.347
Old:
```html
  <p><code>CLAUDE_CONFIG_DIR</code> relocates <code>~/.claude</code>, which is how the clean-config test above works and how people keep separate work and personal accounts.</p>
```
New:
```html
  <p><code>CLAUDE_CONFIG_DIR</code> relocates <code>~/.claude</code>, which is how the clean-config test above works and how people keep separate work and personal accounts. Since version 2.1.347 it also stops <code>~/.claude/CLAUDE.md</code> from loading. If your instructions vanish in a second account, add <code>@~/.claude/CLAUDE.md</code> to that directory's <code>CLAUDE.md</code>.</p>
```

### P18. content/m16.html: changelog example (optional; the current 2.1.346 example is still true)
Source: changelog 2.1.347 ("Changed (breaking) Agent SDK apps and Claude Code GitHub Actions: read-only Bash commands with shell syntax, such as `$` or brackets, now need the app's permission or a `Bash` allow rule")
Old:
```html
One example from version 2.1.346: <code>claude -p</code> with text or JSON output now exits with status 1, not 0, when a skill or custom command can't build its prompt. A CI job that relied on the old behavior changes meaning overnight.</p>
```
New:
```html
One example from version 2.1.347: in Claude Code GitHub Actions and Agent SDK apps, read-only Bash commands that use shell syntax such as <code>$</code> or brackets now need the app's permission or a <code>Bash</code> allow rule. A CI job that relied on the old behavior changes meaning overnight.</p>
```

### P19. content/m11.html: OpenSpec version
Source: https://github.com/Fission-AI/OpenSpec/releases/tag/v2.4.2
Old:
```html
<td>Current. 2.4.1 at the time of writing</td>
```
New:
```html
<td>Current. 2.4.2 at the time of writing</td>
```

### P20. content/cheatsheet.html: lead paragraph versions
Source: changelog (2.1.354), OpenSpec release v2.4.2
Old:
```html
Facts reflect Claude Code 2.1.346 and OpenSpec 2.4.1 (December 2026).
```
New:
```html
Facts reflect Claude Code 2.1.354 and OpenSpec 2.4.2 (December 2026).
```

### P21. content/cheatsheet.html: effort shortcut row
Source: https://code.claude.com/docs/en/interactive-mode (keyboard shortcuts table)
Old:
```html
      <tr><td><code>Option+P</code> / <code>Alt+P</code></td><td>Switch model without clearing the prompt</td></tr>
```
New:
```html
      <tr><td><code>Option+P</code> / <code>Alt+P</code></td><td>Switch model without clearing the prompt</td></tr>
      <tr><td><code>Shift+Up</code> / <code>Shift+Down</code></td><td>Raise or lower effort for this session</td></tr>
```

### P22. research/core-facts.md: header line
Old:
```markdown
Latest release per the changelog: **2.1.346 (Dec 11, 2026)**.
```
New:
```markdown
Latest release per the changelog: **2.1.346 (Dec 11, 2026)**. Updated 2026-12-22 for **2.1.354 (Dec 21, 2026)**: see "Delta 2.1.347 to 2.1.354" at the end and research/facts-delta-2026-12.md.
```

### P23. research/core-facts.md: section 0 default model line
Source: model-config
Old:
```markdown
- **Default model is Opus 5.5** (Pro, Max, Ultra, Team, Enterprise, API, Bedrock, Google Cloud). Sonnet 5.5 is the default on Microsoft Foundry. The default effort is `medium` on Opus 5.5, Sonnet 5.5, Haiku 5.5 and Fable 5.2.
```
New:
```markdown
- **Default model is Opus 5.6** (v2.1.354+: Pro, Max, Ultra, Team, Anthropic API, Claude Platform on AWS, Google Cloud, most Bedrock regions). Enterprise stays on Opus 5.5 until an admin allows 5.6. Sonnet 5.6 is the default on Microsoft Foundry and for a `claude setup-token` token on a machine with no saved login. The default effort is `medium` on Opus 5.5 and later, Sonnet 5.5 and later, Haiku 5.5 and Fable 5.2.
```

### P24. research/core-facts.md: alias table rows
Source: model-config alias table
Old:
```markdown
| `default` | Runtime default for your account (Opus 5.5 on most providers; Sonnet 5.5 on Foundry) |
| `best` | Same as `opus` |
| `opus` | Opus 5.5 (Anthropic API, Agent Platform, Foundry, Bedrock) |
| `sonnet` | Sonnet 5.5 (Anthropic API, Agent Platform, Foundry); Sonnet 4.6 on Claude Platform on AWS; Sonnet 4.5 on Bedrock |
```
New:
```markdown
| `default` | Runtime default for your account (Opus 5.6 on most plans and providers; Opus 5.5 on Enterprise until allowed; Sonnet 5.6 on Foundry) |
| `best` | Same as `opus` |
| `opus` | Opus 5.6 (Anthropic API, Claude Platform on AWS, Claude Models on Google Cloud, Bedrock incl. Mantle, Agent Platform, Foundry). Older Opus on Mantle, in Bedrock regions without 5.6, with org restrictions, or with fast mode on |
| `sonnet` | Sonnet 5.6 (same providers as `opus`; was 4.5 on Bedrock and 4.6 on Claude Platform on AWS before v2.1.354) |
```

### P25. research/extensions-facts.md: header and subagent concurrency
Old:
```markdown
The current release in the changelog is **2.1.346 (December 11, 2026)**.
```
New:
```markdown
The current release in the changelog is **2.1.346 (December 11, 2026)**; updated 2026-12-22 for **2.1.354 (December 21, 2026)**, see section 12.
```
Old:
```markdown
At least 20 can run at once by default; change with `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` (v2.1.217+).
```
New:
```markdown
From v2.1.349, up to 64 can run at once by default (32 on machines with 4 GB of memory or less); change with `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` (v2.1.217+).
```

### P26. research/sdd-parallel-facts.md: OpenSpec version table
Old:
```markdown
| **2.4.1** | **2026-12-12** | **latest** at time of writing |
```
New:
```markdown
| 2.4.1 | 2026-12-12 | safer global skill updates (asks before discarding edits unless `--force`) |
| **2.4.2** | **2026-12-21** | **latest** as of 2026-12-22; Explore skill shortened, no CLI changes |
```

---

## Fact sheet updates (append)

### Append to research/core-facts.md

```markdown
---

## Delta 2.1.347 to 2.1.354 (checked 2026-12-22)

Sources: CHANGELOG.md (2.1.347–2.1.354) and code.claude.com/docs/en/ model-config, fast-mode, memory, settings-reference, interactive-mode, keybindings, permission-modes, auto-mode-config, sandbox-setup, code-review-local, commands. Releases: 2.1.347 (Dec 14), 2.1.348 (Dec 15), 2.1.349–2.1.351 (Dec 16), 2.1.352 (Dec 17; current `stable`), 2.1.353 (Dec 18), 2.1.354 (Dec 21; `latest`).

### Models (2.1.354)
- New: Opus 5.6 (`claude-opus-5-6`) and Sonnet 5.6 (`claude-sonnet-5-6`), both with a 1M-token window; the changelog gives $4/$20 and $2/$10 per MTok. `opus` and `sonnet` resolve to them on the Anthropic API, Claude Platform on AWS, Claude Models on Google Cloud, Bedrock (incl. Mantle) and Agent Platform/Foundry. `haiku`: Haiku 5.5 on the Anthropic API, Haiku 4.5 elsewhere. `fable`: Fable 5.2.
- Default model by account: Opus 5.6 for Pro, Max, Ultra, Team, Anthropic API, Claude Platform on AWS and Google Cloud; Bedrock: Opus 5.6 except on Mantle or in regions that keep an older version (EU, Japan, Australia until they get a 5.6 profile); Enterprise: Opus 5.5 until an admin allows 5.6; Foundry: Sonnet 5.6; a `claude setup-token` token on a machine with no saved login: Sonnet 5.6.
- Saved Opus 5.5/Sonnet 5.5 picks on your account move to 5.6; full model IDs in settings stay. Pin with the full ID (`/model claude-opus-5-5`) or `ANTHROPIC_DEFAULT_OPUS_MODEL` / `ANTHROPIC_DEFAULT_SONNET_MODEL`.
- Opus 5.6 needs data retention unless your organization is confirmed for ZDR with it.
- `sonnet[1m]` has no effect on Sonnet 5 or later and `opus[1m]` has none on Opus 4.7 or later (native 1M).
- Breaking: Sonnet 5.6 errors if `CLAUDE_CODE_EXTRA_BODY` sets thinking to `disabled` or `between_tools`.
- Sonnet 4.6 left the Pro/Max/Ultra model list on Dec 17, 2026 (still usable with `--model claude-sonnet-4-6`).
- Thinking can't be turned off on Opus 5.5 and later, Sonnet 5.5 and later, Haiku 5.5, or Fable.

### Effort
- Default `medium` on Fable 5.2, Opus 5.5 and later, Sonnet 5.5 and later, Haiku 5.5.
- `/effort <level>` (or Enter in the slider or `/model`) saves the level per model under `modelSettings` in user settings; `s` applies it to the session only. A level saved for a 5.5 model doesn't carry over to 5.6 (and neither does an auto-compact window).
- A top-level `effortLevel` works in project, local, managed and `--settings`; in user settings it's ignored for Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.2 and newer models. Neither key accepts `max`.
- Shortcuts: `Shift+Up` / `Shift+Down`, or `Ctrl+X` then `=` / `-` (session only). Keybinding actions `chat:increaseEffort` / `chat:decreaseEffort`. Anthropic API from v2.1.311 (Ctrl+X forms v2.1.323); cloud providers from v2.1.354 on the newest models; not on the Claude apps gateway or with `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS`.

### Fast mode
- Not generally available for Opus 5.6 on the Anthropic API. With fast mode on, new sessions start on Opus 5.5 at fast pricing; picking Opus 5.6 runs at standard speed even though `/fast` shows ON; background sessions stay on Opus 5.6 at standard speed.
- Opus 5.6 fast mode exists on Google Cloud's Agent Platform (v2.1.354; regions `global`, `us`, `eu`) and Claude Models on Google Cloud ($8/$40).
- Prices unchanged: Fable 5.2 $16/$80, Opus 5.5 $8/$40, Opus 5 $10/$50. Still not on Bedrock, Foundry, Claude Platform on AWS.

### Keyboard shortcuts (add to section 3)
| Keys | Effect |
| :- | :- |
| `Shift+Up` / `Shift+Down` (or `Ctrl+X` `=` / `-`) | Raise / lower effort for this session. |
| `Ctrl+X Y` | In a "Blocked by auto mode" prompt: allow (always, or for the session when offered). |
| `Ctrl+X O` | In a "Blocked by auto mode" prompt: allow once. |

### Memory and config
- Breaking (2.1.347): with `CLAUDE_CONFIG_DIR` set, `~/.claude` instructions (`CLAUDE.md`, `rules/`) stop loading. Keep them with `@~/.claude/CLAUDE.md` in `$CLAUDE_CONFIG_DIR/CLAUDE.md` and a symlink from `$CLAUDE_CONFIG_DIR/rules` to `~/.claude/rules`.
- 2.1.352: startup warning when `CLAUDE_CONFIG_DIR` starts with `~` (a literal `~` isn't expanded). In settings `env`, write an absolute path.
- 2.1.348: `MEMORY.md` is no longer presented to Claude as instructions it must follow exactly; put strict rules in `CLAUDE.md`.
- 2.1.354: startup warning and a `/status` line when `MEMORY.md` exceeds its 200-line or 25 KB load limit.

### Permissions, auto mode, sandbox
- 2.1.347: auto mode block prompt when Claude stops without a blocked action; `Ctrl+X Y` always allow, `Ctrl+X O` allow once. 2.1.348: commands with pipes or `&&` can be allowed for the session from that prompt.
- 2.1.347: a built-in check refuses `rm` of your home folder, the whole disk or a top-level system folder (macOS, Linux, WSL), even in a script.
- 2.1.347: plan mode asks you more often before planning when the request is unclear.
- 2.1.349: sandbox network prompt reworked: an unallowed site fails at once, a card asks after the turn (`Ctrl+X O` session, `Ctrl+X Y` always), Claude retries. 2.1.353: `Ctrl+X D` denies and moves on.
- 2.1.354: `sandbox.filesystem.ask`: paths sandboxed commands can't use until you approve them. Entries are strings or `{ "path", "access": "write", "reason", "yesLasts": "session" }`.
- 2.1.353: `disableAllHooks`, `disableSkillShellExecution` and `"skipWebFetchPreflight": false` in user settings override a project's `.claude/settings.json` (not `settings.local.json`).

### Commands
- `/code-review`: below `max` effort on Fable and Opus 5.5 or later, it hides nits and pre-existing bugs by default (also in `-p` and the SDK from 2.1.347); `--include-nits`, `--include-pre-existing` show them. Security and `REVIEW.md` findings are labeled; "Important" label removed (2.1.347).
- `/eval-builder [question]` (2.1.347, beta, subscription sign-in): test `/code-review` on your repository's past bugs and tune `REVIEW.md`.
- `/remote-control <message>` turns Remote Control on and sends the message; `/remote-control off` turns it off (2.1.347).
- `/goal`: changelog 2.1.354 says conditions can be up to 8,000 characters (docs still say 4,000; see Unverified).

### Open items for this delta
- See "Unverified" in research/facts-delta-2026-12.md.
```

### Append to research/extensions-facts.md

```markdown
---

## 12. Delta 2.1.347 to 2.1.354 (checked 2026-12-22)

Sources: CHANGELOG.md and code.claude.com/docs/en/ sub-agents, mcp, hooks, headless, skills, env-vars, permissions.

- **Subagents:** default concurrent limit is 64, or 32 with 4 GB of memory or less (v2.1.349; was 20). Override with `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`. From 2.1.354, when you ask for more than can run, Claude starts the rest as others finish instead of stopping to ask.
- **Skills from MCP servers: generally available (2.1.353).** A server (added by you, from a plugin, or a claude.ai connector, v2.1.347+) can provide skills. Name: `<server>:<skill>`, run as `/<server>:<skill>` (e.g. `/docs:pdf report.pdf`). Connector and plugin servers add a prefix (`claude_ai_Docs:pdf`, `plugin_my-plugin_docs:pdf`). Approval: a prompt in Manual/acceptEdits; the classifier decides in auto mode; **Allow this version** skips prompts until the skill's files change. Rules: `Skill(mcp__docs__*)` (deny, ask, or allow in user/managed settings for user/local/managed servers), `Skill(docs:pdf)`, `mcp__docs` (skills and tools). On with Pro/Max/Ultra `/login`; off on Team/Enterprise until the org turns them on; on by default for Team/Enterprise from January 21, 2027; on cloud providers an admin sets `disableDirectMcpSkills: false` in managed settings (not in `claude -p`).
- **MCP events (2.1.349, opt-in beta, Pro/Max/Ultra; docs say v2.1.345+):** Claude can subscribe to server events and start work when one arrives. Not in `bypassPermissions` or `dontAsk`. Treat events as untrusted input (prompt injection).
- **Hooks:** `UserPromptSubmit` input gains `attachments` (v2.1.348): entries with `type` `image` or `document`, optional `media_type`, and `file_path` for saved images. `onFailure` accepts `"continue"` or `"block"`. `mcp_tool` hooks now retry (and may run twice) when their server restarts or its connection drops, instead of blocking (2.1.354); `"onFailure": "block"` blocks if the retry fails. Managed `PostToolUse` hooks can't turn a failed tool call into a success by rewriting its output (2.1.354). The 2.1.353 change letting `SubagentStop` hooks block or read structured output was reverted in 2.1.354 (use a `PreToolUse` hook on `StructuredOutput`).
- **Headless:** `claude -p --output-format json` adds `earlier_results` (v2.1.353), an array of earlier turns' answers when background work started another turn; `result` holds only the last turn. Robust read: `jq -r '.earlier_results[]?, .result'`.
- **Breaking (2.1.347), Agent SDK apps and Claude Code GitHub Actions:** read-only Bash commands with shell syntax such as `$` or brackets now need the app's permission or a `Bash` allow rule. (Changelog only; not yet on the github-actions docs page.)
- **Skills `$N` (2.1.347):** `$N` is one digit; use `$ARGUMENTS[10]` for later arguments. `$N` right after one or two capitals (`ID$1`) stays literal; use `$ARGUMENTS[1]`. A literal `$` before a digit is escaped as `\$1.00` (skills docs). (One-digit rule: changelog only.)
- **Plugins:** plugins installed from npm need npm 7+ (2.1.354). `claude plugin disable --all` leaves on-by-default built-in plugins alone (2.1.353). Built-in "Claude Platform" plugin searches the Claude API docs on Pro/Max/Ultra (2.1.349; turn off in `/plugin`). `pluginRedirects` managed setting (2.1.352).
- **MCP sign-in:** experimental XAA sign-in removed (`claude mcp xaa`, `--xaa`, `oauth.xaa`, `xaaIdp`) (2.1.352). `/logout` and `claude auth logout` ask MCP servers to revoke recent logins (2.1.347). Sign-in prompt appears when a server asks for auth during a tool call (2.1.349).
- **Env:** `CLAUDE_CODE_WEB_SEARCH_MODEL` chooses the WebSearch model (2.1.349).
- **Code review:** `/code-review --stack` (2.1.352, changelog; not yet in the commands table). Code Review (GitHub app) skips errors a compiler or type checker would catch (2.1.353).
```

### Append to research/sdd-parallel-facts.md

```markdown
---

## Update 2026-12-22: OpenSpec 2.4.2

- **2.4.2 (2026-12-21), patch:** the Explore skill (`/openspec-explore`) is less than half its previous length (about 1,400 words instead of 3,300). Steps for creating a change, and for a project not set up for OpenSpec, moved into reference files the agent reads only when needed. Explore still never writes code and still asks before writing planning files. Rules for stores, custom schemas and Create lifecycle actions are kept. Run `openspec update` after upgrading to refresh installed skills. No CLI commands, flags, skill names or file layouts changed. Source: https://github.com/Fission-AI/OpenSpec/releases/tag/v2.4.2 and the repo's `CHANGELOG.md`.
- **2.4.1 (2026-12-12), recorded for completeness:** `init` and `update` now ask before discarding edits to **global** skills unless you pass `--force`; dry runs report global skill changes separately. `openspec init --scope project` saves the choice in the project config. Source: OpenSpec `CHANGELOG.md`.
```

---

## Unverified (no patch proposed)

1. **MCP parameter rules in settings files.** Changelog 2.1.352: "Added support in settings files for deny and ask rules on one parameter of an MCP tool, such as `mcp__github__create_pull_request(repo:acme*)`". The current permissions page still says: "When Claude Code loads a settings file, it skips any `mcp__` rule that has parentheses" and to use `--disallowedTools`. The docs and changelog disagree, so don't teach it yet.
2. **Bash allow rules and `xargs`.** Changelog 2.1.347 (breaking): `Bash(rm *)` and `Bash(sed *)` no longer cover those commands when `xargs` runs them. The permissions page still says an allow rule such as `Bash(grep *)` matches `xargs grep pattern` with no flags. It may apply only to some commands. The lessons don't mention `xargs`, so nothing to patch.
3. **`/goal` length.** Changelog 2.1.354 says up to 8,000 characters (was 4,000); goal docs still say 4,000. The lessons don't state a limit.
4. **`/code-review --stack`.** In the 2.1.352 changelog but not in the current `/code-review` usage line on the commands page.
5. **`sandbox.network.allowLocalPorts`** (macOS, 2.1.352). In the changelog but not found in settings-reference. Leave out.
6. **`git status` / `diff` / `log` asking first (2.1.349).** "Changed Claude's `git status`, `diff` and `log` to ask first, except in auto mode, where you trust only a folder inside the repository…". The scope (which trust situation triggers it) is unclear from the changelog, and I didn't find it on a docs page. Lesson 2.4's exercise says `git status` "may still ask" in accept-edits mode, which is still compatible.
7. **`~` in `CLAUDE_CONFIG_DIR`.** The lessons use `CLAUDE_CONFIG_DIR=~/.claude-work claude` as a shell prefix assignment, where bash and zsh expand `~`. The 2.1.352 startup warning targets a literal, unexpanded `~` (for example from settings `env`). No change needed; optionally switch to `$HOME` for robustness.
8. **OpenSpec 2.4.1 global-skill prompt vs m11's warning.** m11 says `openspec update` "replaces the built-in skill folders entirely, and any edits you made inside them are lost". Since 2.4.1 it asks before discarding **global** skill edits unless `--force`. This predates the course's baseline (2.4.1), and the warning is still sound advice, so it isn't patched. Consider a review later.
