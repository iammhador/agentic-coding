# Claude Code core facts (course source of truth)

Verified against code.claude.com/docs (quickstart, cli-reference, commands, interactive-mode, permission-modes, permissions, settings, memory, model-config, fast-mode, context-window, checkpointing, sessions, common-workflows, best-practices, sandboxing, setup, authentication, output-styles, skills, changelog) on 2026-12-14. Latest release per the changelog: **2.1.346 (Dec 11, 2026)**. Updated 2026-12-22 for **2.1.354 (Dec 21, 2026)**: see "Delta 2.1.347 to 2.1.354" at the end and research/facts-delta-2026-12.md.

Items marked **UNVERIFIED** could not be confirmed from the docs fetched for this sheet.

---

## 0. Surprising or recently changed (read first)

- **Starting permission mode is `auto`, not `default`.** From v2.1.283, interactive terminal and VS Code sessions start in auto mode on every plan and provider. `claude -p` and Agent SDK runs with no mode set start in `default` (v2.1.302+) and deny anything that would prompt unless allowed.
- **`defaultMode` of `auto` or `bypassPermissions` in `.claude/settings.json` or `.claude/settings.local.json` is ignored.** Set it in user or managed settings, or pass a flag.
- **Default model is Opus 5.6** (v2.1.354+: Pro, Max, Ultra, Team, Anthropic API, Claude Platform on AWS, Google Cloud, most Bedrock regions). Enterprise stays on Opus 5.5 until an admin allows 5.6. Sonnet 5.6 is the default on Microsoft Foundry and for a `claude setup-token` token on a machine with no saved login. The default effort is `medium` on Opus 5.5 and later, Sonnet 5.5 and later, Haiku 5.5 and Fable 5.2.
- **"think", "think hard" are not keywords.** `ultrathink` still is. Extended thinking cannot be switched off on Opus 5.5, Sonnet 5.5, Haiku 5.5 or Fable; effort controls it.
- **Fast mode is billed to usage credits on subscription plans**, not included in plan limits. It costs more per token (Opus 5.5 $8/$40 per MTok input/output; Fable 5.2 $16/$80; Opus 5 $10/$50). It is unavailable on Bedrock, Foundry and Claude Platform on AWS. Opus 4.7 fast mode was removed July 24, 2026; Opus 4.8 fast mode is removed November 30, 2026.
- **Renamed or removed commands:** `/vim` removed (use `/config` -> Editor mode); `/release-notes` is now `/changelog` (old name still works); `/pr-comments` removed in v2.1.91; `claude login` and `claude logout` now point to `claude auth login` / `claude auth logout`; `--enable-auto-mode` removed in v2.1.111 (auto is in the Shift+Tab cycle; use `--permission-mode auto`).
- **Custom commands and skills are merged.** `.claude/commands/` still works, but skills are preferred for new work. If a skill and a command share a name, the skill wins.
- **Two Homebrew casks:** `claude-code` (stable, about a week behind) and `claude-code@latest`. Native installs auto-update; Homebrew, WinGet, apt, dnf and apk do not auto-update by default.
- **The `#` memory shortcut is not documented** in the current interactive-mode quick-command table or the memory page. Use "remember ..." in a prompt, `/memory`, or ask Claude to edit CLAUDE.md. Treat `#` as **UNVERIFIED**.
- **Google Cloud Vertex AI is now named "Google Cloud's Agent Platform"** in the docs. The env switch is still `CLAUDE_CODE_USE_VERTEX`.
- **Checkpoints do not undo Bash side effects** (only files edited by Claude's file tools are tracked), and do not restore subagent edits in most cases.
- **Sandboxing does not cover Read/Edit/Write tools**, only Bash, PowerShell and Monitor. Native Windows cannot use sandboxing (use WSL2). It is not a security boundary.

---

## 1. Installation, auth, updates, diagnostics

### Requirements
- macOS 13.0+; Windows 10 1809+ or Server 2019+; Ubuntu 20.04+; Debian 10+; Alpine 3.19+.
- 4 GB+ RAM, x64 or ARM64; internet connection; a supported country.
- Shell: Bash, Zsh, PowerShell or CMD. Git for Windows is recommended on native Windows (gives the Bash tool); WSL needs no Git for Windows.

### Install (recommended native installer)
```bash
# macOS, Linux, WSL
curl -fsSL https://claude.ai/install.sh | bash
```
```powershell
# Windows PowerShell
irm https://claude.ai/install.ps1 | iex
```
```batch
:: Windows CMD
curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd
```
Pin a version or channel: `curl -fsSL https://claude.ai/install.sh | bash -s stable` or `... | bash -s 2.1.89`.

Other methods:
- Homebrew: `brew install --cask claude-code` (stable) or `brew install --cask claude-code@latest`. Upgrade with `brew upgrade claude-code` (or `@latest`). Run `brew cleanup` to reclaim space.
- WinGet: `winget install Anthropic.ClaudeCode`. Upgrade: `winget upgrade Anthropic.ClaudeCode`.
- Linux packages: apt, dnf, apk repos are signed; channels `stable` and `latest`. Upgrade with `sudo apt update && sudo apt upgrade claude-code`, `sudo dnf upgrade claude-code`, or `apk update && apk upgrade claude-code`.
- npm: `npm install -g @anthropic-ai/claude-code@latest` (Node.js 18+). Do not use `sudo`. Upgrade with the same command; avoid `npm update -g`. The npm package installs the same native binary via optional dependencies.

Verify: `claude --version` (prints e.g. `2.1.211 (Claude Code)`).

### Authentication
- `claude` on first run opens a browser login. Or run `claude auth login` (flags: `--email`, `--sso`, `--console` for Console API billing). `claude auth status` (JSON; `--text` for humans; exit 0 if logged in). `claude auth logout`. In a session: `/login`, `/logout`.
- Account types: Claude Pro, Max, Ultra, Team or Enterprise (recommended; the free claude.ai plan has no Claude Code access); Claude Console (API billing, pre-paid credits); Amazon Bedrock, Google Cloud's Agent Platform, Microsoft Foundry; a self-hosted Claude apps gateway for SSO.
- Cloud provider switches: `CLAUDE_CODE_USE_BEDROCK`, `CLAUDE_CODE_USE_VERTEX`, `CLAUDE_CODE_USE_FOUNDRY`. The login prompt also offers "3rd-party platform" setup.
- Long-lived token for CI: `claude setup-token` (one-year OAuth token, needs a subscription), then `export CLAUDE_CODE_OAUTH_TOKEN=...`. Not read in `--bare` mode.
- Credential precedence (first match wins): (1) cloud provider switch variables; (2) `ANTHROPIC_AUTH_TOKEN` (Bearer); (3) `ANTHROPIC_API_KEY` (you are asked once to approve it; always used with `-p`); (4) `apiKeyHelper` script output; (5) `CLAUDE_CODE_OAUTH_TOKEN`; (6) Anthropic profile / federation credentials (named via `ANTHROPIC_PROFILE` ranks here); (7) subscription OAuth from `/login`.
- Storage: macOS Keychain (falls back to `~/.claude/.credentials.json` mode 0600); Linux `~/.claude/.credentials.json`; Windows `%USERPROFILE%\.claude\.credentials.json`.
- Multiple accounts: separate `CLAUDE_CONFIG_DIR` per account, e.g. `alias claude-work='CLAUDE_CONFIG_DIR=~/.claude-work claude'`.
- `/status` shows login method and which credential is in use.

### Updating
- Native installs check on startup and periodically and install in the background; the new version applies next start.
- Manual: `claude update`. Install a specific build: `claude install stable`, `claude install latest`, or `claude install 2.1.89`.
- Release channel: setting `"autoUpdatesChannel": "latest"` (default) or `"stable"` (about one week old). Pin with `"minimumVersion"`.
- Disable background checks: `"env": { "DISABLE_AUTOUPDATER": "1" }` (manual `claude update` still works). `DISABLE_UPDATES` blocks all update paths.
- `/restart` applies an installed update (native macOS/Linux, Pro/Max/Ultra).

### Diagnostics
- `claude doctor`: read-only terminal diagnostics without starting a session (install health, settings validation errors, Remote Control eligibility).
- `/doctor` (in session): a bundled skill that runs a setup checkup and proposes fixes Claude can apply. `/doctor prompt-audit [path]` audits CLAUDE.md and extension files.
- `claude --debug` and `/debug` enable debug logs (`--debug='mcp,startup'` filters).

### Uninstall
- Native: `rm -f ~/.local/bin/claude && rm -rf ~/.local/share/claude` (PowerShell: remove `%USERPROFILE%\.local\bin\claude.exe` and `%USERPROFILE%\.local\share\claude`).
- Homebrew: `brew uninstall --cask claude-code` (or `claude-code@latest`). WinGet: `winget uninstall Anthropic.ClaudeCode`. npm: `npm uninstall -g @anthropic-ai/claude-code`.
- Config removal (destructive): `rm -rf ~/.claude ~/.claude.json` (and project `.claude`, `.mcp.json`).

---

## 2. Starting sessions and CLI flags

### Commands
| Command | What it does |
| :- | :- |
| `claude` | Interactive session in the current directory |
| `claude "query"` | Interactive session with an initial prompt |
| `claude -p "query"` / `--print` | One-shot, prints the answer, exits (non-interactive) |
| `cat logs.txt \| claude -p "explain"` | Piped input |
| `claude -c` / `--continue` | Most recent conversation in this directory |
| `claude -c -p "query"` | Continue via print mode |
| `claude -r` / `--resume` | Session picker |
| `claude -r "<name or id>" "query"` | Resume a named/ID session with a new prompt |
| `claude -n name` / `--name` | Name the session at startup |
| `claude --from-pr 1234` | Picker filtered to sessions linked to a PR |
| `claude -w name` / `--worktree` | Start in an isolated git worktree at `<repo>/.claude/worktrees/<name>` |
| `claude update` | Update now |
| `claude doctor` | Diagnostics |
| `claude agents` | Agent view of background sessions |
| `claude mcp` | Manage MCP servers (`claude mcp add`, `login`, `logout`) |
| `claude plugin` | Manage plugins (alias `plugins`) |
| `claude auth login/logout/status` | Account auth |
| `claude setup-token` | Long-lived OAuth token for CI |
| `claude purge [path]` | Delete a project's local state |
| `claude remote-control` (alias `rc`) | Server mode for Remote Control |

### Flags worth teaching
- Model and effort: `--model <alias or full name>` (e.g. `sonnet`, `opus`, `haiku`, `fable`, `claude-opus-5-5`); `--effort <low|medium|high|xhigh|max|ultracode>`; `--fallback-model`.
- Permissions: `--permission-mode <default|acceptEdits|plan|auto|dontAsk|bypassPermissions|manual>` (`manual` is an alias for `default`); `--dangerously-skip-permissions` (same as `bypassPermissions`); `--allow-dangerously-skip-permissions` (adds bypass to the Shift+Tab cycle without starting in it); `--allowedTools` / `--allowed-tools` (e.g. `"Bash(npm test)" "Read"`); `--disallowedTools` / `--disallowed-tools`; `--tools` (restrict built-in tools, `""` disables all); `--permission-prompt-tool`; `--permission-prompts none|host`.
- Directories and config: `--add-dir <path>` (grants file access; most `.claude/` config is not discovered from it); `--settings <file-or-json>`; `--setting-sources user,project,local`; `--mcp-config <files>`; `--strict-mcp-config`; `--plugin-dir <path>`; `--agent <name>`; `--agents <json>`.
- Prompt control: `--system-prompt` / `--system-prompt-file` (replace); `--append-system-prompt` / `--append-system-prompt-file` (append); `--disable-slash-commands`; `--bare` (skips hooks, skills, commands, subagents, MCP, auto memory, CLAUDE.md; for scripts); `--safe-mode` (start with customizations disabled to troubleshoot).
- Print-mode output: `--output-format text|json|stream-json`; `--input-format text|stream-json`; `--json-schema <schema>` (validated JSON output); `--max-turns <n>`; `--max-budget-usd <amount>`; `--include-partial-messages` (needs stream-json and --verbose); `--no-session-persistence`.
- Sessions: `--resume`, `--continue`, `--fork-session` (new ID when resuming), `--session-id <uuid>`.
- Debugging: `--verbose`; `--debug` / `--debug='mcp,startup'`; `--debug-file <path>`; `--ax-screen-reader`.
- Browser: `--chrome` / `--no-chrome`.

Examples:
```bash
claude --permission-mode plan
claude -p "run the tests" --permission-mode dontAsk --allowedTools "Bash(npm test)" "Read"
claude --model sonnet --effort high "refactor the auth module"
claude -p "summarize this log" --output-format json | jq -r '.result'
claude --continue --add-dir ../shared-lib      # --add-dir is not restored on resume
```

### Resuming: what is and is not restored
- Restored: conversation, model, permission mode (terminal `--continue`/`--resume`; not in `-p`), active goal, session-scoped scheduled tasks.
- Not restored (re-pass the flag): `--mcp-config`, `--plugin-dir`, `--add-dir`, `--settings`, `--fallback-model`, `--tools`, `--allowedTools`, `--disallowedTools`.

---

## 3. Interface: input modes and keyboard shortcuts

### Input modes and prefixes
- `/` at the start: command or skill. The `/` menu also lists plugin and MCP commands. Several skills can be chained in one message (`/skill-a /skill-b do XYZ`, up to six).
- `!` at the start: shell mode. Runs the command directly, adds its output to the session, and Claude responds to it.
- `@`: file path mention with autocomplete (Tab accepts). `@file` includes content; `@dir` includes a listing. Also `@server:resource` for MCP resources. `CLAUDE_CODE_DISABLE_FILE_MENTIONS=1` stops content inclusion.
- `:` followed by a name: emoji shortcode.
- `?` on empty input: shortcut help panel.
- Commands are recognized only at the start of a message; a mid-prompt `/` offers completion but does not run.
- Image input: drag and drop, or paste with `Ctrl+V` (macOS: `Cmd+V` in iTerm2; Windows and WSL: `Alt+V` if `Ctrl+V` is intercepted). Shows an `[Image #N]` chip. You can also give a path.
- Multiline input: `\` then Enter (all terminals); `Ctrl+J` (any terminal); Shift+Enter (native in iTerm2, WezTerm, Ghostty, Kitty, Warp, Windows Terminal 1.25+; otherwise run `/terminal-setup`); Option+Enter after enabling Option as Meta on macOS; or paste a block.
- Up and Down: move through the prompt, then through command history. Ctrl+R: reverse history search.

### Keyboard shortcuts
| Keys | Effect |
| :- | :- |
| `Esc` | Interrupt Claude mid-turn (work so far is kept); closes a dialog. Queued messages are then sent. |
| `Esc` `Esc` | With text in the prompt: clear the draft (recall with Up). With empty prompt: open the rewind menu. |
| `Shift+Tab` | Cycle permission modes (see section 4). Also closes a comment field on a permission prompt. |
| `Ctrl+C` | Interrupt a running operation; with nothing running, first press clears input, second press exits. |
| `Ctrl+D` | Exit (press twice within 800 ms). With text in the prompt, deletes the next character. |
| `Ctrl+L` | Redraw the screen. |
| `Ctrl+O` | Toggle transcript viewer (tool detail, timestamps, model per message). Also expands collapsed MCP call lines. |
| `Ctrl+R` | Reverse search through command history. |
| `Ctrl+B` | Background running Bash commands and agents (tmux users press twice). |
| `Ctrl+T` | Show or hide Claude's task checklist. Use `/tasks` to see background shells and subagents. |
| `Ctrl+G` or `Ctrl+X Ctrl+E` | Edit the prompt in your default text editor. |
| `Ctrl+S` | Stash the current prompt; press again on an empty prompt to restore it. |
| `Ctrl+Z` | Suspend to shell (Unix); `fg` resumes. |
| `Ctrl+X Ctrl+K` | Stop all running background subagents in this session. |
| `Ctrl+Enter` or `Ctrl+X Ctrl+S` | Send queued messages now. |
| `Up` / `Down` or `Ctrl+P` / `Ctrl+N` | Move in the prompt, then history. |
| `Tab` | Accept an autocomplete suggestion; on a permission prompt, add a comment to the answer. |
| `Option+P` / `Alt+P` | Switch model without clearing the prompt. |
| `Option+T` / `Alt+T` | Toggle extended thinking (no effect on Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable). |
| `Option+O` / `Alt+O` | Toggle fast mode. |
| `Ctrl+A` / `Ctrl+E` | Start / end of the current line. `Ctrl+U`, `Ctrl+K`, `Ctrl+W`, `Ctrl+Y` for deleting and pasting back. |
| `Alt+B`, `Alt+F`, `Alt+D`, `Alt+Y` | Word moves and deletes (macOS needs Option as Meta). |

- Option/Alt shortcuts on macOS require "Option as Meta" in your terminal (see `terminal-config` docs page).
- Keybindings are customizable in `~/.claude/keybindings.json` (open with `/keybindings`); a few readline bindings are not remappable.
- Vim mode: `/config` -> Editor mode. `"editorMode": "vim"` in user settings. `vimInsertModeRemaps` in user settings maps a two-key sequence (e.g. `jj`) to Esc.

### Side questions and queuing
- `/btw <question>`: ask a side question without adding it to the conversation.
- Type while Claude works: the message is queued and sent after the turn. Up from the first row takes queued messages back.

---

## 4. Permission modes, rules and sandboxing

### Modes
| Mode (config value) | What runs without asking | Typical use |
| :- | :- | :- |
| `default` (CLI alias `manual`) | Reads in working directories and pre-approved actions. Edits and commands prompt. | Sensitive or unfamiliar work |
| `acceptEdits` | Reads, edits in the working directory, and common filesystem commands (`mkdir`, `touch`, `rm`, `rmdir`, `mv`, `cp`, `sed`) | Iterating on code you will review |
| `plan` | Reads and exploration. Edits through file tools are blocked until you approve. Shell commands go to the classifier if auto mode is available (`useAutoModeDuringPlan` on by default). | Reviewing a plan before changes |
| `auto` | Everything, with a background classifier reviewing actions | Long tasks, fewer prompts |
| `dontAsk` | Reads and pre-approved tools. Anything that would prompt is denied. | Locked-down CI and scripts |
| `bypassPermissions` | Everything except explicit `ask` rules and critical-path removals | Disposable containers and VMs only |

- Deny rules apply in every mode, including `bypassPermissions`. Allow rules have no effect in `bypassPermissions`.
- `bypassPermissions` cannot be entered mid-session if the session did not start with it. It is refused as root or under sudo on Linux and macOS (unless in a recognized sandbox). First run shows a warning; accepting writes `"skipDangerousModePermissionPrompt": true` to `~/.claude/settings.json`.

### Starting mode (precedence)
1. `--permission-mode <mode>` or `--dangerously-skip-permissions`.
2. `permissions.defaultMode` in a settings file. `auto` and `bypassPermissions` are ignored from project and local settings.
3. Built-in default: `auto` for interactive terminal and VS Code sessions (v2.1.283+); `default` for `claude -p` and the Agent SDK (v2.1.302+) and when auto is disabled by `disableAutoMode`.

```json
{ "permissions": { "defaultMode": "acceptEdits" } }
```

### Cycling during a session
- `Shift+Tab` cycles `default` (shown "manual mode on") -> `acceptEdits` -> `plan`, then `bypassPermissions` (only if enabled) and `auto` (last). From `auto` the first press goes to `default`. `dontAsk` is never in the cycle and must be set by flag.
- Status bar labels: `⏸ manual mode on`, `⏵⏵ accept edits on`, `⏸ plan mode on`, `⏵⏵ auto mode on`, `⏵⏵ don't ask on`, `⏵⏵ bypass permissions on`.
- Leave plan mode: press Shift+Tab with no prompt open; at the approval prompt press Esc first.
- Bash prompt in Manual or acceptEdits: "Yes, and switch to auto mode" (v2.1.247+).

### Auto mode
- Availability: all plans; on by default for Team and Enterprise (admins can disable via `permissions.disableAutoMode` in managed settings). Requires Opus 4.6+, Sonnet 4.6+, Haiku 5.5, or Fable on Anthropic-managed providers; Sonnet 5+, Opus 4.7+, Haiku 5.5, or Fable on Bedrock, Agent Platform, Foundry and gateways. If unavailable, a session asked to start in auto starts in Manual.
- A separate classifier reviews each action not auto-approved or blocked by a rule. Reads and in-directory edits are auto-approved first. Default classifier model: Sonnet 5; override with `CLAUDE_CODE_AUTO_MODE_MODEL`.
- Blocked by default (examples): `curl | bash`, sending sensitive data externally, production deploys and migrations, force push, `git reset --hard`, `terraform destroy`, merging unapproved PRs, mass cloud-storage deletion.
- Broad allow rules are dropped on entry (`Bash(*)`, `Bash(python*)`, `Agent`), narrow ones stay.
- Fallback: 3 consecutive blocks or 20 total pauses auto mode and resumes prompting. Recent denials appear in `/permissions` under "Recently blocked".
- Inspect rules: `claude auto-mode defaults` (built-in) and `claude auto-mode config` (with your settings). `/auto-mode-setup` drafts `autoMode.environment` entries. Reset: `claude auto-mode reset`.

### Permission rules
- Keys: `permissions.allow`, `permissions.ask`, `permissions.deny` (arrays of strings) in any settings file.
- Evaluation order: deny first, then ask, then allow. A broad deny cannot be carved out by a narrower allow.
- Tool-only rule (`"Bash"`, `"Edit"`) matches all uses. As a deny rule, a bare name removes the tool from Claude's context.
- Specifiers:
  - `Bash(npm run build)`: exact command.
  - `Bash(npm run test *)` (space before `*`): prefix match, also matches bare `npm run test`. Equivalent suffix form: `Bash(npm run test:*)`.
  - `Bash(git log * main)`: wildcard in the middle.
  - `Read(./.env)`, `Read(./secrets/**)`, `Edit(src/**)`, `WebFetch(domain:example.com)`, `WebFetch(domain:*.example.com)`.
  - `Bash(run_in_background:true)`: match by input parameter.
  - MCP: `mcp__<server>__<tool>`; wildcard `mcp__puppeteer__*`; deny `"mcp__*"` removes all MCP tools.
- Path patterns: `//path` absolute from filesystem root; `~/path` from home; `/path` relative to the settings source's project root; `./path` or bare `path` relative to current directory. Bare filenames match at any depth (`Read(.env)`).
- `Write(...)`, `Glob(...)`, `Grep(...)` path rules do not match. Use `Edit(...)` for Write and `Read(...)` for Glob and Grep.
- Bash matching: rules are split on `&&`, `||`, `;`, `|`, `&`, newlines. Certain wrappers are stripped (`timeout`, `time`, `nice`, `nohup`, `stdbuf`). `npx`, `docker exec`, `devbox run` are not stripped.
- Example:
```json
{
  "permissions": {
    "allow": ["Bash(npm run lint)", "Bash(npm run test *)", "Edit(src/**)"],
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)", "Read(./.env.*)", "WebFetch"]
  }
}
```
- Approvals from the prompt: "Yes, and don't ask again" writes an allow rule to `.claude/settings.local.json` (repo-wide for Bash prefixes). `/permissions` manages rules by scope and working directories. Add a comment to an answer with Tab.

### Sandboxing
- Turn on with `/sandbox` (choose a mode), or `sandbox.enabled` in settings. Platforms: macOS, Linux, WSL2. Native Windows: use WSL2. Linux and WSL2 need additional packages first (see sandbox-setup page).
- Covers Bash, PowerShell and Monitor tools and the programs they start, including subagent commands.
- Does not cover Read, Edit and Write, which are checked by permission rules. Command hooks and local MCP servers run outside the sandbox.
- Default: writes allowed in the starting directory and a temp dir; reads allowed for most files (deny specific ones); network connections to unlisted hosts can prompt.
- Auto-allow: a sandbox mode that approves most sandboxed Bash commands (see the sandbox-setup page). Note from the changelog (v2.1.345): sandboxed Bash commands are now checked like any other in auto mode, so `sandbox.autoAllowBashIfSandboxed` no longer approves them there.
- Not a security boundary; run Claude Code in a container or VM for isolation.

---

## 5. Built-in slash commands

Type `/` to list. Not all are visible on every plan or platform. Bundled skills appear in the same menu.

### Session and context
| Command | Description |
| :- | :- |
| `/clear [name]` | New conversation with empty context. Optional name labels the old one in `/resume`. Old session is kept. |
| `/compact [instructions]` | Summarize the conversation to free context; optional focus text. |
| `/context [all]` | Colored grid of context usage with optimization suggestions. `all` lists per-file detail (fullscreen). |
| `/autocompact [auto\|<tokens>]` | Set the auto-compact window, e.g. `/autocompact 500k`; `auto` restores the model default. |
| `/resume [session]` | Switch to another session by ID or name, or open the picker. |
| `/rename [name]` | Rename the session (shown on the prompt bar). |
| `/branch [name]` | Copy the conversation so far into a branch and switch to it; original kept. |
| `/fork [prompt]` | Copy the conversation into a new background session and keep working here. |
| `/rewind` (aliases `/checkpoint`, `/undo`) | Rewind code and/or conversation, or summarize from a point. |
| `/export [filename]` | Export the conversation as plain text (clipboard or file). |
| `/copy [N]` | Copy the last (or Nth-latest) assistant response. |
| `/recap` | One-line summary of the session on demand. |
| `/btw [question]` | Side question that does not join the history. |
| `/exit` (alias `/quit`) | Exit. Ctrl+D twice also exits. |

### Models, effort, cost
| Command | Description |
| :- | :- |
| `/model [model]` | Switch model and save as default; no argument opens a picker; `s` applies to this session only. Left/right arrows adjust effort. |
| `/effort [level\|auto\|status\|ultracode [on\|off]]` | Set effort level; `status` prints it. |
| `/fast [on\|off]` | Toggle fast mode. |
| `/advisor [model\|off]` | Enable the advisor tool (second model consulted at key moments). |
| `/usage` (aliases `/cost`, `/stats`) | Session cost, plan usage limits and activity. |
| `/usage-credits` | Configure or request usage credits when a limit is hit. |
| `/rate-limit-options` | Options when a usage limit blocks a request. |

### Configuration and memory
| Command | Description |
| :- | :- |
| `/init` | Create a CLAUDE.md for the project. `CLAUDE_CODE_NEW_INIT=1` for the interactive flow (also covers skills, hooks, personal memory). |
| `/memory` | Edit CLAUDE.md files; toggle auto memory; view auto memory entries. |
| `/config [key=value]` | Settings interface; `/config verbose=true` sets one value. |
| `/status` | Version, model, account, connectivity and `Setting sources`. |
| `/permissions` | Manage allow/ask/deny rules, working directories, recent auto-mode denials. |
| `/add-dir <path>` | Add a working directory for file access. |
| `/cd <path>` | Move the session to a new working directory. |
| `/sandbox` | Toggle sandbox mode. |
| `/output-style [style]` | List or switch output styles (e.g. `concise`). |
| `/theme` | Change color theme. |
| `/statusline` | Configure the status line (describe it or auto-configure). |
| `/keybindings` | Open the keybindings file. |
| `/terminal-setup` | Install a Shift+Enter binding for newlines in VS Code, Cursor, Alacritty, Zed. |
| `/color [color\|default]` | Set the prompt bar color for the session. |
| `/voice [hold\|tap\|off]` | Voice dictation (needs claude.ai account). |
| `/tui [classic\|fullscreen]` | Choose the terminal renderer. |
| `/focus` | Toggle focus view (last prompt, tool summary, final response). |
| `/scroll-speed` | Mouse wheel speed (fullscreen only). |

### Agents, tools, integrations
| Command | Description |
| :- | :- |
| `/agents` | Reminder and entry point for subagents (`.claude/agents/`, `~/.claude/agents/`). |
| `/hooks` | View hook configurations. |
| `/mcp [reconnect\|enable\|disable] [server\|all]` | MCP server list and OAuth. |
| `/plugin [subcommand]` | Plugin menu; subcommands `list`, `install`, `enable`, `disable`. |
| `/reload-plugins [--force]` | Reload plugins without restarting. |
| `/reload-skills` | Re-scan skill directories. |
| `/skills` | List skills (filter; `t` sorts by token count). |
| `/skill-doctor` | Show skill context cost and usage; the Stats tab in interactive mode. |
| `/tasks` (alias `/bashes`) | View and manage background shells and subagents. |
| `/workflows` | Watch, pause, resume, save workflow runs. |
| `/chrome` | Configure Claude in Chrome. |
| `/ide` | IDE integration status. |
| `/remote-control` | Make this session available from claude.ai or the Claude app. |
| `/remote-env` | Default cloud environment for cloud sessions started from the CLI. |
| `/teleport` (alias `/tp`) | Pull a cloud session into this terminal. |
| `/desktop` | Continue the session in the Claude Desktop app. |
| `/install-github-app` | Install the Claude GitHub App (optional Actions setup). |
| `/install-slack-app` | Install the Claude Slack app. |
| `/import [codex\|gemini\|cursor]` | Bring config from other coding agents. |
| `/web-setup` | Connect GitHub for cloud sessions. |

### Code review, git and quality
| Command | Description |
| :- | :- |
| `/diff` | Review working-tree changes, including Claude's edits. |
| `/review` (alias of `/code-review`) | Review the current diff or a PR/branch/path. Options: effort (`low`..`ultra`), `--fix`, `--comment`, `--max-findings`. |
| `/security-review` | Security review of changes on the current branch vs the default branch. |
| `/ultrareview [PR or branch]` | Deep multi-agent review in a cloud sandbox. |
| `/simplify` | Review changed code for cleanup and apply fixes (quality, not bugs). |
| `/verify` | Build, run and observe the app to confirm a change works. |
| `/run` | Launch and drive the project's app. |
| `/ship`, `/steward`, `/autofix-pr` | Commit, push and watch a PR (see the ship-command page). |
| `/fewer-permission-prompts` | Scan transcripts and add a read-only allowlist to project settings. |
| `/debug [description]` | Enable debug logging and troubleshoot from the debug log. |
| `/doctor` | In-session setup checkup with fixes. |
| `/insights` | HTML report on recent sessions. |
| `/team-onboarding` | Generate a teammate onboarding guide from usage. |
| `/bug [report]` | Report a bug or share the conversation, with a consent step. |
| `/feedback [report]` | Send product feedback; same dialog and consent as `/bug`. |
| `/help` | Help and command list. |
| `/changelog` (alias `/release-notes`) | Browse release notes. |
| `/privacy-settings`, `/upgrade`, `/login`, `/logout`, `/access`, `/passes`, `/mobile`, `/radio`, `/stickers`, `/heapdump`, `/setup-bedrock`, `/setup-vertex` | Account, privacy, provider and utility commands. |

### Planning, background and scheduling
| Command | Description |
| :- | :- |
| `/plan [description]` | Enter plan mode; with a description, start planning that task. |
| `/goal [condition\|clear]` | Keep working across turns until a condition is met. |
| `/loop [interval] [prompt]` | Run a prompt repeatedly while the session stays open (bundled skill). |
| `/schedule [description]` | Create or manage cloud scheduled tasks (routines). |
| `/background [prompt]` | Detach the session to run as a background agent. |
| `/subtask <task>` | Spawn a forked subagent that inherits the conversation. |
| `/batch <instruction>` | Parallel large-scale changes in 5 to 30 units (bundled skill). |
| `/deep-research <question>` | Multi-source cited research workflow (bundled workflow). |
| `/stop` | Stop the background session you are attached to. |

### Bundled skills (examples)
`/batch`, `/claude-api`, `/code-review`, `/debug`, `/design`, `/doctor`, `/loop`, `/run`, `/run-skill-generator`, `/simplify`, `/slides`, `/update-config`, `/verify`, `/whiteboard`, `/dataviz`, `/workflow-authoring`, `/fewer-permission-prompts`. `/skills` lists your skills but omits bundled ones.

---

## 6. Models and effort

### Aliases (`/model`, `--model`, `"model"` setting)
| Alias | Resolves to |
| :- | :- |
| `default` | Runtime default for your account (Opus 5.6 on most plans and providers; Opus 5.5 on Enterprise until allowed; Sonnet 5.6 on Foundry) |
| `best` | Same as `opus` |
| `opus` | Opus 5.6 (Anthropic API, Claude Platform on AWS, Claude Models on Google Cloud, Bedrock incl. Mantle, Agent Platform, Foundry). Older Opus on Mantle, in Bedrock regions without 5.6, with org restrictions, or with fast mode on |
| `sonnet` | Sonnet 5.6 (same providers as `opus`; was 4.5 on Bedrock and 4.6 on Claude Platform on AWS before v2.1.354) |
| `haiku` | Haiku 5.5 (Anthropic API); Haiku 4.5 on most other providers |
| `fable` | Fable model for the hardest, longest-running tasks (Fable 5.2 outside gateway sessions) |
| `opusplan` | Opus in plan mode, Sonnet for execution |
| `sonnet[1m]`, `opus[1m]`, `opusplan[1m]` | 1M-token context variants |

- Full IDs in the docs: `claude-opus-5-5`, `claude-opus-5`, `claude-opus-4-8`, `claude-opus-4-7`, `claude-opus-4-6`, `claude-sonnet-5`, `claude-sonnet-4-6`, `claude-sonnet-4-5`, `claude-haiku-5-5`, `claude-haiku-4-5`, `claude-fable-5-2`, `claude-fable-5-1`, `claude-fable-5`.
- Priority: `/model` in session > `--model` > `ANTHROPIC_MODEL` env > `"model"` setting > `ANTHROPIC_DEFAULT_MODEL`.
- Per-alias env vars: `ANTHROPIC_DEFAULT_OPUS_MODEL`, `..._SONNET_MODEL`, `..._HAIKU_MODEL`, `..._FABLE_MODEL`. `CLAUDE_CODE_SUBAGENT_MODEL` exists (behavior detail not verified here).
- Subagents inherit the main model unless their definition sets `model` (e.g. `model: haiku`).
- `opusplan` example: `/model opusplan`.

### Effort
| Model | Levels | Default |
| :- | :- | :- |
| Fable 5.2, Opus 5.5, Sonnet 5.5, Haiku 5.5 | low, medium, high, xhigh, max | medium |
| Opus 5, Sonnet 5, Opus 4.8, Opus 4.7 | low, medium, high, xhigh, max | Opus 4.7: xhigh; others: high |
| Opus 4.6, Sonnet 4.6 | low, medium, high, max | high |

- Set with `/effort <level>` (or the slider with `/effort`; `/effort auto` clears), `claude --effort <level>`, `CLAUDE_CODE_EFFORT_LEVEL`, the `effortLevel` setting (accepts low, medium, high, xhigh; not max), or `modelSettings`. Skill and subagent frontmatter can set `effort:`.
- Resolution: `CLAUDE_CODE_EFFORT_LEVEL` > in-session choice > `--effort` > saved settings > model default.
- `ultracode` is not an effort level. It is a mode (`/effort ultracode`, `--effort ultracode`, `"ultracode": true`) where Claude orchestrates dynamic workflows for substantive tasks.

### Extended thinking
- `ultrathink` anywhere in a prompt requests deeper reasoning for that turn (can raise that turn to xhigh). Disable with `CLAUDE_CODE_DISABLE_ULTRATHINK=1`.
- `Option+T` / `Alt+T` toggles thinking for the session on models where it can be switched. `alwaysThinkingEnabled` in `/config`. `MAX_THINKING_TOKENS=0` disables on older models.
- "think", "think hard", "think more" are ordinary text (not keywords).
- `Ctrl+O` shows verbose thinking; `showThinkingSummaries: true` for full summaries.

### Fast mode
- Enable: `/fast` (then Space to toggle, Enter to confirm), `Option+O`/`Alt+O`, or `"fastMode": true` in user settings. `/fast on` in a cloud session. In `-p`, only via `--settings '{"fastMode": true}'`.
- Same model, up to 2.5x faster, higher cost. The `↯` icon appears when on. Opus 5.5 is the default fast-mode model in v2.1.280+.
- Requirements: subscription plans need usage credits turned on (`/usage-credits`); Team and Enterprise need an Owner to enable fast mode; Console orgs need fast mode access (Opus 5 requires provisioning). Not on Bedrock, Foundry or Claude Platform on AWS.
- Per-session opt-in: `"fastModePerSessionOptIn": true` in settings. Disable entirely: `CLAUDE_CODE_DISABLE_FAST_MODE=1`.
- First fast-mode enable bills the conversation so far as a cache write at fast-mode prices.
- Fast mode vs effort: fast mode keeps quality and raises cost; lower effort reduces thinking time and can reduce quality.

---

## 7. Context management

- Each session starts with a fresh context window. What loads before you type: system prompt, output style, auto memory (`MEMORY.md`, first 200 lines or 25 KB), environment info, MCP tool names, skill descriptions, `~/.claude/CLAUDE.md`, project CLAUDE.md.
- What consumes context as you work: each file read, tool output (e.g. test output), search results, rules matched by path, hook output, Claude's own responses, invoked skill bodies, MCP tool definitions.
- Auto-compaction runs as you approach the auto-compact window. Tune with `/autocompact 500k` or `/autocompact auto`.
- `/compact [focus]`: summarize now, e.g. `/compact focus on the auth bug fix`.
- `/clear`: empty context (old session kept; resume with `/resume`).
- `/rewind` then "Summarize from here" or "Summarize up to here": compress part of the conversation; add guidance text in the row labeled "add context (optional)".
- `/context`: live breakdown by category with suggestions; `/memory` to edit loaded memory files.
- What survives compaction: project-root CLAUDE.md and unscoped rules (reloaded from disk); auto memory (reloaded); skill descriptions (rebuilt); the plan from plan mode (reloaded); path-scoped rules and nested CLAUDE.md (reloaded on demand, so put must-persist rules in the root CLAUDE.md or drop `paths:`); up to five recently modified files (text or path); invoked skill bodies (truncated, oldest dropped); background commands and subagents keep running. Conversation details are summarized.
- Models with a 1M-token window: Fable models, Sonnet 5 and later, Haiku 5.5, Opus 4.6 and later, Sonnet 4.6 (`[1m]` variant needed on Opus 4.6 and Sonnet 4.6).
- Practical advice from the docs: `/clear` between unrelated tasks; delegate large reads to subagents; keep CLAUDE.md short (target under 200 lines); check `/usage` for what drains your limits; `/clear oauth-migration` names the session you leave.

---

## 8. Memory: CLAUDE.md, rules, auto memory

### CLAUDE.md locations
| Scope | Path | Who |
| :- | :- | :- |
| Managed policy | macOS `/Library/Application Support/ClaudeCode/CLAUDE.md`; Linux and WSL `/etc/claude-code/CLAUDE.md`; Windows `C:\Program Files\ClaudeCode\CLAUDE.md` | All users in the org |
| User | `~/.claude/CLAUDE.md` | You, all projects |
| Project | `./CLAUDE.md` or `./.claude/CLAUDE.md` | Team (commit it) |
| Local | `./CLAUDE.local.md` (add to `.gitignore`) | You, this project |
| Subdirectory | `CLAUDE.md` in subfolders | Loads on demand when Claude reads or edits files there |

- At launch Claude loads CLAUDE.md and CLAUDE.local.md from the working directory and every parent up to (not including) the filesystem root. All are concatenated, not overridden. Higher directories are read first, so closer files are read last. Within a directory, CLAUDE.local.md comes after CLAUDE.md.
- Subdirectory CLAUDE.md files load when Claude first touches that subdirectory.
- `--add-dir` directories: set `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1` to load their `CLAUDE.md`, `.claude/CLAUDE.md`, `CLAUDE.local.md` and `.claude/rules/*.md` (rules with `paths:` excluded).
- Size: target under 200 lines per file. Path-scoped rules are the way to keep a long file lean. CLAUDE.md over 4 MiB is skipped.

### Imports
- `@path/to/file` inside CLAUDE.md imports the file (relative to the importing file). Max depth: four hops. Wrap in backticks to keep it literal: `` `@README.md` ``.
- Imports do not reduce context cost; they only organize.
- External imports (outside the working directory) need one-time approval.

### Rules
- `.claude/rules/*.md` (recursive, subfolders allowed). One topic per file.
- Path-scoped rules: frontmatter `paths:` (glob list). Loads only when Claude works with matching files.
- User rules: `~/.claude/rules/` apply to every project.
- Symlinks into `.claude/rules/` are supported; targets outside the project need approval.
- Exclude rules via `claudeMdExcludes` setting (glob patterns).

### AGENTS.md
- Claude reads a repository's `AGENTS.md` when there is no CLAUDE.md or CLAUDE.local.md in the working directory or above. If a CLAUDE.md exists, only CLAUDE.md is read from the project. Setting `Project instructions` to `claude-md-and-agents-md` reads both. Managed CLAUDE.md, `~/.claude/CLAUDE.md` and rules always load.

### Auto memory
- On by default. Toggle in `/memory` (writes `autoMemoryEnabled` to `~/.claude/settings.json`) or `"autoMemoryEnabled": false` in a settings file.
- Storage: `~/.claude/projects/<project>/memory/` (project derived from the git repo, shared across worktrees). `MEMORY.md` is the index, loaded at start (first 200 lines or 25 KB). Topic files load on demand.
- Relocate: `"autoMemoryDirectory": "~/my-custom-memory-dir"` (absolute or `~/`).
- Remembering on request: "always use pnpm, not npm" saves to auto memory. To put it in CLAUDE.md, say "add this to CLAUDE.md" or edit via `/memory`.
- Auditing: `/memory` shows entries; `/doctor prompt-audit` checks instruction files.

### Commands
- `/init`: generates a CLAUDE.md from the codebase. `/memory`: open and edit files and toggle auto memory.
- Best practice (current docs): keep CLAUDE.md to what Claude cannot infer from code (conventions, procedures, gotchas); do not write directory layouts or tech-stack lists. Put team procedures in skills; enforce must-happen steps with hooks, deny rules or managed settings.

---

## 9. Settings

### Files and scope
| Scope | File | Affects | Commit? |
| :- | :- | :- | :- |
| Managed | `managed-settings.json`, MDM profiles, server-managed settings (claude.ai admin console) | Everyone in the org | Admin-controlled |
| Command line | `--settings <file-or-json>` | One session | No |
| Project local | `.claude/settings.local.json` | You, this project | No (gitignored automatically when Claude writes it) |
| Project shared | `.claude/settings.json` | Everyone on the repo | Yes |
| User | `~/.claude/settings.json` | You, all projects | No |

- Precedence, highest first: managed > command line > project local > project shared > user.
- Arrays (for example `permissions.allow`) merge across scopes. `fallbackModel`, `modelPicker`, `availableModels` (managed) and `modelSettings` follow their own rules.
- `~/.claude.json` holds account state, MCP configs, trust decisions and global config keys written by `/config`.
- Some keys are ignored in project files (for example `defaultMode` of `auto` or `bypassPermissions`, and telemetry variables in `env`). Trust-gated keys in project files (`permissions.allow`, `additionalDirectories`, `extraKnownMarketplaces`, most `env`) apply only after you trust the folder. `deny` and `ask` rules apply immediately.
- `$schema`: `"$schema": "https://json.schemastore.org/claude-code-settings.json"` for editor autocomplete.
- Strict JSON: no comments, no trailing commas.

### Changing settings
- `/config` (Config tab) for common personal options; `/config key=value`.
- Edit the file directly; Claude reloads most keys without restart.
- Session-only: `claude --settings '{"model": "claude-opus-5-5"}'` or a per-key flag or env var.
- Verify: `/status` (`Setting sources` line); `claude doctor` lists rejected entries.
- Broken file: a Settings Error dialog appears in interactive mode; `-p` runs skip broken files and print what was dropped.

### Important keys (illustrative)
| Key | Purpose |
| :- | :- |
| `permissions` (`allow`, `ask`, `deny`, `defaultMode`, `additionalDirectories`) | Rules and starting mode |
| `env` | Environment variables for Claude's sessions |
| `model`, `effortLevel`, `modelSettings`, `availableModels`, `modelPicker` | Model and effort |
| `fastMode`, `fastModePerSessionOptIn` | Fast mode |
| `hooks` | Lifecycle hooks (PreToolUse, PostToolUse, Stop, etc.) |
| `statusLine` | Status line command (set by `/statusline`) |
| `outputStyle` | Output style name |
| `autoMemoryEnabled`, `autoMemoryDirectory` | Auto memory |
| `autoMode` (`environment`, `allow`, ...) | Auto mode classifier configuration |
| `sandbox` (`enabled`, `autoAllowBashIfSandboxed`, `filesystem.allowRead`) | Bash sandbox |
| `autoUpdatesChannel`, `minimumVersion` | Update behavior |
| `editorMode`, `vimInsertModeRemaps` | Vim mode (user settings only) |
| `cleanupPeriodDays` | Transcript and snapshot retention (default about 30 days) |
| `plansDirectory` | Where plan files are saved (default `~/.claude/plans/`) |
| `claudeMdExcludes` | Exclude CLAUDE.md or rule files by pattern |
| `alwaysThinkingEnabled` | Extended thinking default |
| `teammateMode` | Agent team display |
| `spinnerTipsEnabled` | Show or hide spinner tips |

Full list: code.claude.com/docs/en/settings-reference (linked from the settings page; referenced as "All settings").

### Output styles
- Built-in: Default (no style added), Proactive (starts work without asking routine questions; permission mode still applies), Concise (leads with the result, no preamble or recap), Explanatory (adds `Insight` blocks explaining choices), Learning (Explanatory plus leaves `TODO(human)` spots for you to write code).
- Switch: `/output-style concise`, `/config` -> Output style, or `"outputStyle": "Explanatory"` (case-sensitive value).
- Custom style: Markdown file in `~/.claude/output-styles/` or `.claude/output-styles/` with frontmatter `name`, `description`, `keep-coding-instructions` (true keeps the software-engineering section), `force-for-plugin`.
- Output styles are instructions, not guarantees. Use hooks for guaranteed behavior.

---

## 10. Checkpointing and rewind

- Every prompt that starts a turn creates a checkpoint. Snapshots are kept for the 100 most recent checkpoints per session. Snapshot files are deleted in the retention sweep about 30 days after the session last saved one (`cleanupPeriodDays` extends this).
- Open the rewind menu: `/rewind` (aliases `/checkpoint`, `/undo`) or Esc Esc with an empty prompt (in vim mode, Esc Esc from NORMAL mode).
- Menu actions:
  - Restore code and conversation.
  - Restore conversation (keep current code).
  - Restore code (keep conversation).
  - Summarize from here (compress forward; original prompt returns to input).
  - Summarize up to here (compress earlier messages).
  - Never mind.
- Summaries do not change files on disk; the transcript keeps the originals.
- After `/clear`, the rewind menu shows a `/resume <id> (previous session)` entry until you exit.

What rewind does NOT undo:
- Bash command changes, unless the file was already edited by Claude's file tools earlier in the conversation (then later Bash changes to it are reverted). Files only Bash touched are untracked. Use git.
- Subagent edits in most cases (foreground forked skills are the exception).
- External edits you or another session made to a file Claude edited after the checkpoint (commit or copy first).
- Symlinked or hard-linked files (skipped with a warning).
- It is not a replacement for version control.

---

## 11. Sessions, tasks, background work and plan mode

### Sessions
- Transcripts: `~/.claude/projects/<project>/<session-id>.jsonl`, where `<project>` is the working path with non-alphanumeric characters replaced by `-` (truncated and hashed past 200 characters). Format is internal and may change; use `/export` or `claude -p --output-format json` for scripts.
- Resume: `claude -c` (most recent here), `claude -r` (picker), `claude -r <name-or-id>`, `claude --from-pr <n>`, `/resume` (in session).
- Picker keys: arrows or j/k; Enter resumes; Space previews; Ctrl+R renames; `/` or typing searches; Ctrl+A all projects; Ctrl+W all worktrees; Ctrl+B current git branch; Esc exits.
- Name: `claude -n auth-refactor`, `/rename auth-refactor`, or Ctrl+R in the picker. Accepting a plan gives an automatic title if unnamed.
- Branch: `/branch [name]` (copies history, switches; original kept) or `claude --continue --fork-session` (new ID).
- Export: `/export [filename]`.
- Delete: `claude purge [path]` (project state); `claude rm <id>` for background sessions. Retention default about 30 days (`cleanupPeriodDays`).
- Not in picker or `--continue`: sessions from `claude -p`, the Agent SDK, and `/loop`. `claude -p --continue` includes them.
- Environment: `CLAUDE_CONFIG_DIR` relocates `~/.claude`; `CLAUDE_CODE_SKIP_PROMPT_HISTORY` suppresses writes.

### Task list and background work
- Claude's task checklist: `Ctrl+T` shows or hides it in the status area.
- Background Bash and agents: `Ctrl+B` (tmux: press twice); `/background [prompt]` detaches the whole session; `/tasks` (alias `/bashes`) lists running shells and subagents; `Ctrl+X Ctrl+K` stops background subagents.
- Background sessions: `claude --bg "task"`, `claude agents` (agent view), `claude attach <id>`, `claude logs <id>`, `claude stop <id>`, `claude respawn <id>`, `claude rm <id>`.
- `/loop [interval] [prompt]` re-runs a prompt while the session stays open; omit the interval to self-pace.

### Worktrees and parallel work
- `claude --worktree feature-auth` (or `-w`); worktree at `<repo>/.claude/worktrees/<name>`. Needs at least one commit. Cleanup of abandoned worktrees is automatic after `cleanupPeriodDays` if they hold no work.

### Plan mode
- Enter: `Shift+Tab` until `⏸ plan mode on`; `/plan [description]`; `claude --permission-mode plan`.
- Claude explores, reads and writes a plan. Edits through file tools are blocked until you approve. Shell commands go to the classifier (if auto is available) or prompt.
- Approval options (exact labels): `Yes, and use auto mode` (or `Yes, auto-accept edits` / `Yes, and switch to BYPASS PERMISSIONS ...` depending on availability), `Yes, manually approve edits`, `No, keep planning`.
- Edit the plan: `Ctrl+G` opens it in your editor. Plans saved to `~/.claude/plans/` (or `plansDirectory`).
- Leave without approving: Shift+Tab with no prompt open (Esc first at the approval prompt).
- Recent change (v2.1.345): Claude decides whether to use Explore and Plan agents and suggests plan mode only when the approach is unclear.

---

## 12. Official best practices (current page)

The current best-practices page (code.claude.com/docs/en/best-practices) is organized around these points:

1. **Tell Claude what it cannot see.** Put deploy steps, never-read files, budgets and definitions of done where Claude can find them. Hand over artifacts directly (paste screenshots, give file paths, use `gh` for issues).
2. **Write a specific prompt.** Name the file, describe the symptom, say what "fixed" looks like.
3. **Brainstorm first** when the approach is open.
4. **Keep CLAUDE.md short.** Scope rules with `.claude/rules/` and `paths:`. Put team procedures in skills.
5. **Give Claude a check to run.** Something that returns pass or fail (tests, build exit code, a browser screenshot). Ask for evidence (command output or screenshot), not "all tests pass". `/verify` runs the app and inspects the result. `/code-review` gives a fresh reviewer.
6. **Enforce rules that cannot have exceptions** with hooks, deny rules or managed settings. "CLAUDE.md is for guidelines; Claude can decide a guideline does not apply."
7. **Limit access** with permission rules and the sandbox.
8. **Change defaults deliberately**: permission mode, model and effort. Auto mode is the default in terminal and VS Code sessions.
9. **Know subagent costs.** Subagents run in their own context and cost tokens. Set `model: haiku` for simple jobs; `tools: Read, Grep, Glob` for read-only reviewers.
10. **Keep cost and context down.** `/usage` first; `/clear` between unrelated tasks; `/clear <name>` to name the session you leave; background loops and subagents keep sending requests.
11. **Steer the session.** Watch the first minute. Esc stops Claude and keeps the work so far. `/rewind` (or Esc Esc) rolls back code, conversation or both. After two failed corrections, run `/clear` and write a better prompt rather than a third correction. `/btw` for quick questions. `/rename` plus `claude --resume <name>` for multi-day work.
12. **Let Claude run without you.** `claude -p` from scripts (`git log --oneline -20 | claude -p "summarize"`); cloud scheduled tasks, Desktop scheduled tasks, GitHub Actions or `/loop`; parallel sessions with worktrees or agent view.
13. **What you can stop doing.** Describing architecture and file layout in CLAUDE.md (Claude reads the repo itself); micromanaging the context window (compaction is automatic on 1M models).

Not found on the current page (**UNVERIFIED** as named methodologies): the "explore, plan, code, commit" workflow and a TDD-specific workflow as official named steps. Plan mode, "Plan before editing", "Delegate research to subagents" and `/verify` cover the same ground in the common-workflows page.

Common workflow recipes (common-workflows page): understand a codebase ("give me an overview of this codebase"), find code, fix bugs (paste the error, name the reproduction command), refactor in small testable increments, write tests ("run the new tests and fix any failures"), create PRs ("create a pr"), handle docs, work with images, reference files with `@`, schedule tasks, ask Claude about its own capabilities.

---

## Quick reference: exact paths

- User settings: `~/.claude/settings.json`
- Project settings: `.claude/settings.json`; local: `.claude/settings.local.json`
- State and MCP config: `~/.claude.json`
- Config dir override: `CLAUDE_CONFIG_DIR`
- User CLAUDE.md: `~/.claude/CLAUDE.md`; project: `./CLAUDE.md`; local: `./CLAUDE.local.md`
- Rules: `.claude/rules/`, `~/.claude/rules/`
- Skills: `.claude/skills/<name>/SKILL.md`, `~/.claude/skills/<name>/SKILL.md`
- Legacy commands: `.claude/commands/`
- Subagents: `.claude/agents/`, `~/.claude/agents/`
- Output styles: `.claude/output-styles/`, `~/.claude/output-styles/`
- Auto memory: `~/.claude/projects/<project>/memory/MEMORY.md`
- Plans: `~/.claude/plans/`
- Transcripts: `~/.claude/projects/<project>/<session-id>.jsonl`
- Keybindings: `~/.claude/keybindings.json`
- Debug logs: `~/.claude/debug/<session-id>.txt`
- Credentials (Linux and Windows): `~/.claude/.credentials.json`
- Native binary: `~/.local/bin/claude` (symlink into `~/.local/share/claude/versions/`)

---

## Open items (UNVERIFIED or not found)

- `#` shortcut for memory: not in current docs; treated as not documented.
- Explore, plan, code, commit and TDD as official named workflows: not on the current best-practices page.
- `CLAUDE_CODE_SUBAGENT_MODEL` behavior: named but not described in the model-config excerpt read.
- Exact per-OS Bash sandbox dependency packages: on the sandbox-setup page, not read.
- Full settings-reference key list and env-var reference: linked but not fetched in full; the table above is illustrative.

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
