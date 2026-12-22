# Claude Code extension points and automation: fact sheet

Verified against the official Claude Code docs at code.claude.com/docs (fetched 2026-12-14) and the changelog. The current release in the changelog is **2.1.346 (December 11, 2026)**; updated 2026-12-22 for **2.1.354 (December 21, 2026)**, see section 12. Items marked **UNVERIFIED** were not confirmed against the docs during this research. Items marked **EXAMPLE** are illustrative files written for this sheet, not copied from the docs.

Source pages (all under https://code.claude.com/docs/en/):
- sub-agents.md, skills.md, hooks.md (reference), hooks-guide.md, mcp.md, mcp-quickstart.md
- plugins/create.md, plugins/install.md, plugins/manifest-reference.md, plugins/marketplace-reference.md
- cli-reference.md, headless.md, agent-view.md, worktrees.md, claude-code-on-the-web.md
- github-actions.md, gitlab-ci-cd.md, security.md, changelog.md

---

## 1. Subagents

**What they are.** A subagent is a separate Claude instance with its own context window, system prompt, tool set, and optional model. It handles a delegated task and returns a result to the main conversation. Subagents do not receive the Claude Code system prompt or your conversation history. They do receive CLAUDE.md files, unless the agent is Explore, Plan, or web-fetch, or sets `omitClaudeMd`.

**Built-in subagents** (sub-agents.md):

| Name | Model | Tools | Purpose |
|---|---|---|---|
| Explore | Parent's model (Opus or Fable depending on connection) | Includes Bash and MCP tools; excludes Edit, Write, NotebookEdit | File discovery and codebase search; thoroughness quick/medium/very thorough |
| Plan | Inherits parent | Same as Explore | Designs implementation plans in plan mode |
| general-purpose | Parent's model | All subagent-available tools | Multi-step tasks needing exploration and action |
| claude | Follows model order when spawned | All subagent-available tools | Catch-all when no specialized agent fits |
| statusline-setup | Sonnet | | Runs for `/statusline` |
| claude-code-guide | Haiku | | Answers questions about Claude Code features |
| web-fetch | Haiku, or parent's model if Haiku unavailable | | Reads web pages |

Disable built-ins with a `Agent(Explore)` deny rule, `CLAUDE_CODE_DISABLE_EXPLORE_PLAN_AGENTS=1` (v2.1.198+), or `CLAUDE_AGENT_SDK_DISABLE_BUILTIN_AGENTS=1` in non-interactive mode and the SDK.

**File locations and priority** (higher wins on name collision):
1. Managed settings (organization-wide)
2. `--agents` CLI flag (JSON, current session only, not saved)
3. `.claude/agents/` (project)
4. `~/.claude/agents/` (all projects)
5. Plugin `agents/` directory (lowest)

Project and user directories are scanned recursively. Identity comes only from the `name` field, not the filename or subfolder.

**File format:** Markdown with YAML frontmatter. The body is the system prompt.

**Frontmatter fields.** Only `name` and `description` are required. Multi-word names are camelCase. Unknown fields are silently ignored.

| Field | Required | Type / values |
|---|---|---|
| `name` | Yes | String, max 256 chars, cannot start with `-` or contain `:` |
| `description` | Yes | String; tells Claude when to delegate |
| `tools` | No | Comma-separated string or YAML list. Omitted = inherit all subagent-available tools |
| `disallowedTools` | No | Same format; removed from inherited or listed set |
| `model` | No | `sonnet`, `opus`, `haiku`, `fable`, a full model ID, or `inherit` |
| `permissionMode` | No | `default`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`, `plan`, `manual` (alias of default). Ignored for plugin subagents |
| `maxTurns` | No | Number; output marked partial at limit |
| `autoCompactWindow` | No | Integer, 100000 or more (v2.1.296+) |
| `skills` | No | List of skill names to preload, up to 32 |
| `mcpServers` | No | Server names or inline definitions. Ignored for plugin subagents |
| `hooks` | No | Lifecycle hooks. Ignored for plugin subagents |
| `memory` | No | `user`, `project`, or `local` |
| `background` | No | Boolean; keeps subagent in background even when Claude waits |
| `omitClaudeMd` | No | Boolean (v2.1.271+); skips user, project, local CLAUDE.md |
| `effort` | No | `low`, `medium`, `high`, `xhigh`, `max` |
| `isolation` | No | `worktree` only; runs in a temporary git worktree |
| `color` | No | `red`, `blue`, `green`, `yellow`, `purple`, `orange`, `pink`, `cyan` |
| `initialPrompt` | No | Auto-submitted first turn when run as the main session agent |
| `experimental` | No | Map; `cacheTtl` accepts `5m` or `1h` |

**Minimal example** (from docs), saved as `.claude/agents/code-reviewer.md`:

```markdown
---
name: code-reviewer
description: Reviews code for quality and best practices
tools: Read, Glob, Grep
model: sonnet
---

You are a code reviewer. When invoked, analyze the code and provide
specific, actionable feedback on quality, security, and best practices.
```

**/agents command.** On v2.1.198 and later, `/agents` prints a reminder to ask Claude or edit `.claude/agents/` and `~/.claude/agents/` directly. On v2.1.197 and earlier it opens a wizard with a Running tab and a Library tab. Edits to agent files are picked up within seconds without restart.

**How delegation works:**
- Automatic: Claude matches the task to each `description`. Adding "use proactively" encourages delegation. Claude Code warns at startup when combined descriptions exceed 15,000 tokens.
- Natural language: "Use the code-reviewer subagent to..."
- @-mention: `@"code-reviewer (agent)" look at the auth changes`
- Whole session: `claude --agent code-reviewer`, or `"agent"` in `.claude/settings.json`

**Foreground vs background.**
- Foreground subagents block the main conversation; permission prompts pass through to you.
- Background subagents run concurrently; their permission prompts appear in your main session labeled with the subagent name. Esc denies one tool call without stopping the subagent.
- Subagents Claude spawns from the main conversation start in the background by default, except web-fetch. Set `CLAUDE_CODE_FORK_SUBAGENT=0` to make Claude wait for results in interactive sessions.
- Background subagents get a smaller built-in tool set.

**Parallel use.** Ask Claude to research areas "in parallel using separate subagents." At least 20 can run at once by default; change with `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` (v2.1.217+).

**Forks.** A fork inherits the parent conversation and its exact tool pool. Start one in-session with `/subtask`. For tool-free side questions use `/btw`.

**Resumption.** Each invocation creates a new instance; Claude receives its agent ID. Resume with `SendMessage` using the agent ID or name as `to`; agent teams are not required. Transcripts: `~/.claude/projects/{project}/{sessionId}/subagents/agent-{agentId}.jsonl`.

**Restrictions.**
- Nesting is allowed up to three layers below the main conversation by default. `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` changes it; `1` turns nesting off.
- Removed from every subagent even if listed in `tools`: AskUserQuestion, EndConversation, EnterPlanMode, ExitPlanMode (unless permissionMode is plan), propose_skills, ScheduleWakeup, WaitForMcpServers, Workflow. Agent is removed at the depth limit.
- Plugin subagents ignore `hooks`, `mcpServers`, `permissionMode`.
- `Agent(worker, researcher)` in an agent's `tools` limits which subagent types a `claude --agent` session can spawn.

**Worktree isolation.** Add `isolation: worktree` to frontmatter, or ask Claude to "use worktrees for your agents." See section 8.

**Use cases** (EXAMPLE; the docs name the pattern, not these files): code reviewer (read-only tools, as above), test runner (`tools: Bash, Read, Edit`), researcher (`tools: Read, Grep, Glob, WebSearch, WebFetch`, model `haiku` to save cost).

---

## 2. Skills (Agent Skills)

**Format.** A skill is a directory containing `SKILL.md`. The opening `---` must be line 1.

**Locations and precedence** (skills.md):

| Location | Path | Scope |
|---|---|---|
| Enterprise | `.claude/skills/<name>/SKILL.md` in managed settings dir | All users on org machines |
| Personal | `~/.claude/skills/<name>/SKILL.md` | All your projects |
| Project | `.claude/skills/<name>/SKILL.md` | This repo (commit to share) |
| Nested | `<subdir>/.claude/skills/<name>/SKILL.md` | Sessions in or below subdir |
| Additional dir | `.claude/skills/...` inside a dir passed with `--add-dir` | That session |
| Plugin | `<plugin>/skills/<name>/SKILL.md` | Where plugin enabled, as `/plugin-name:skill-name` |

Precedence for same names: enterprise > personal > project. Plugin skills are namespaced and do not collide. A skill can share a name with a bundled skill or built-in command; yours replaces it.

**Frontmatter.** All fields optional; `description` recommended. Booleans accept yes/no/on/off/1/0.

| Field | Type | Notes |
|---|---|---|
| `name` | string | Command name; defaults to directory name |
| `description` | string | What it does and when to use it. Put the key use case first |
| `when_to_use` | string | Extra trigger text; appended to description in listing |
| `argument-hint` | string | Autocomplete hint, e.g. `[issue-number]` |
| `arguments` | string or list | Named args for `$name` substitution |
| `disable-model-invocation` | bool, default false | true = only you can invoke |
| `user-invocable` | bool, default true | false = hidden from `/` menu; only Claude invokes |
| `allowed-tools` | string or list | Usable without permission prompt while skill is active |
| `disallowed-tools` | string or list | Removed from pool while active |
| `model` | string | Model for the turn, or `inherit` |
| `effort` | low/medium/high/xhigh/max | Effort for the turn |
| `context` | `fork` | Run in a forked subagent |
| `agent` | string | Subagent type when `context: fork` |
| `background` | bool, default true | With `context: fork`, false waits for result. Changelog 2.1.337: `background: false` keeps a skill in the conversation |
| `hooks` | map | Hooks keyed by event name |
| `paths` | string or list | Glob patterns that activate the skill |
| `shell` | `bash` or `powershell` | Shell for `` !`cmd` `` injection |
| `metadata` | map | Free-form |
| `license`, `compatibility` | string | Agent Skills spec; accepted, not acted on |

Outside Claude Code (claude.ai uploads, Skills API) only `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools` are allowed; other keys are a hard error.

**String substitutions:** `$ARGUMENTS` (all args), `$ARGUMENTS[N]` or `$N` (0-based), `$name` (declared in `arguments`), `${CLAUDE_SESSION_ID}`, `${CLAUDE_EFFORT}`, `${CLAUDE_SKILL_DIR}` (dir containing SKILL.md), `${CLAUDE_PROJECT_DIR}`, `${CLAUDE_PLUGIN_ROOT}` and `${CLAUDE_PLUGIN_DATA}` (plugin skills). Escape a literal `$` before a digit/ARGUMENTS/argument name with `\`. If no placeholder receives an argument, `ARGUMENTS: <input>` is appended.

**Dynamic context injection.** `` !`<command>` `` runs before Claude sees the skill and its output replaces the placeholder. Multi-line: a fenced block opened with ```` ```! ````. A non-zero exit aborts the invocation; append `|| true` if needed. Injected commands are checked against permission rules. Set `"disableSkillShellExecution": true` to disable.

**Progressive disclosure.** Skill descriptions stay in context every turn; the full SKILL.md body loads only when invoked. Put reference material in supporting files (`reference.md`, `examples.md`, `scripts/helper.py`) and link them from SKILL.md. Keep SKILL.md under 500 lines. After compaction each skill keeps up to 5,000 tokens, combined budget 25,000.

**Description limit.** Combined `description` + `when_to_use` is truncated at 1,536 characters in the listing.

**Invocation.**

| Frontmatter | You can invoke | Claude can invoke | Description in context |
|---|---|---|---|
| (default) | Yes | Yes | Yes |
| `disable-model-invocation: true` | Yes | No | No |
| `user-invocable: false` | No | Yes | Yes |

Run with `/name` at the start of a message. Anything after it counts as permission for Claude to run the skill.

**Relationship to custom slash commands.** `.claude/commands/` files still work; custom commands have been merged into skills. `.claude/commands/deploy.md` creates `/deploy`, same as `.claude/skills/deploy/SKILL.md`. Commands accept the same frontmatter except `name` and `paths`. If a skill and a command share a name, the skill wins. Move a command into a skill directory to add supporting files.

**Minimal example** (docs), `~/.claude/skills/deploy/SKILL.md`:

```yaml
---
name: deploy
description: Deploy the application to production
disable-model-invocation: true
allowed-tools: Bash(npm run build *) Bash(git push *)
---

Deploy $ARGUMENTS to production:

1. Run the test suite
2. Build the application
3. Push to the deployment target
```

Run `/deploy staging`. Claude will not run it on its own.

**Dynamic-context example** (docs), `.claude/skills/summarize-changes/SKILL.md`:

```yaml
---
name: summarize-changes
description: Summarizes uncommitted changes and flags anything risky. Use when the user asks what changed or wants a commit message.
---

## Current changes

!`git diff HEAD`

Summarize the changes above in two or three bullets, then list any risks.
```

**Writing a good description.** Put the use case first, state the trigger conditions ("Use when..."), and keep it inside the 1,536-character listing limit. Claude chooses skills from this text alone until the body loads.

**skill-creator.** The `/anthropic-skills:skill-creator` skill is present in this environment's skill list. I did not verify its docs page; **UNVERIFIED** as a documented Claude Code feature.

---

## 3. Hooks

**Overview.** Hooks are user-defined shell commands (or prompt, agent, http, or MCP-tool handlers) that run at lifecycle points. They are deterministic: the harness runs them, not the model. Configure in settings JSON.

**Events** (hooks.md reference; the list is larger than older training data suggests):

| Event | When it fires | Can block? | Matcher filters on |
|---|---|---|---|
| SessionStart | Session starts or resumes | No | startup, resume, clear, compact, fork |
| Setup | `--init-only`, or `--init`/`--maintenance` with `-p` | No | init, maintenance |
| UserPromptSubmit | Prompt submitted, before processing | Yes | no matcher |
| UserPromptExpansion | User command expands into a prompt | Yes | command name |
| PreSkillShellCommand | Before a skill's `` !`cmd` `` runs | Yes | Bash, PowerShell |
| PreToolUse | Before a tool call | Yes | tool name |
| PermissionRequest | Tool call needs a permission decision | Yes, via `decision` object | tool name |
| PermissionDenied | Auto mode denies a tool call | No (can use `retry: true`) | tool name |
| PostToolUse | After a tool call succeeds | No (stderr goes to Claude) | tool name |
| PostToolUseFailure | After a tool call fails | No | tool name |
| PostToolBatch | After a parallel tool batch, before next model call | Yes (stops loop) | no matcher |
| Notification | Claude Code sends a notification | No | notification type |
| MessageDisplay | While assistant text is displayed | No (display only) | no matcher |
| SubagentStart | Subagent spawned | No | agent type |
| SubagentStop | Subagent finishes | Yes | agent type |
| TaskCreated | Task created via TaskCreate | Yes (rolls back) | no matcher |
| TaskCompleted | Task marked completed | Yes | no matcher |
| Stop | Claude finishes responding | Yes (continues conversation) | no matcher |
| StopFailure | Turn ends on API error | No | error type |
| Interrupt | Interrupt ends main turn | No | user, session, system |
| TeammateIdle | Agent-team teammate about to idle | Yes | no matcher |
| InstructionsLoaded | CLAUDE.md or `.claude/rules/*.md` loaded | No | load reason |
| ConfigChange | Config file changes mid-session | Yes (not policy_settings) | config source |
| CwdChanged | Working directory changes | No | no matcher |
| DirectoryAdded | Dir added via `/add-dir` or `register_repo_root` | No | slash_command, register_repo_root |
| FileChanged | Watched file changes on disk | No | literal filenames, e.g. `.envrc\|.env` |
| WorktreeCreate | Worktree being created | Yes (any non-zero exit fails) | no matcher |
| WorktreeRemove | Worktree removed | Yes (fails if dir remains) | no matcher |
| PreCompact | Before compaction | Yes | manual, auto |
| PostCompact | After compaction | No | manual, auto |
| PreModelSwitch | Before a requested model switch | Yes | canonical model name |
| PostModelSwitch | After session model changes | No | canonical model name |
| Elicitation | MCP server requests user input | Yes (declines) | MCP server name |
| ElicitationResult | After user answers MCP elicitation | Yes | MCP server name |
| SessionEnd | Session terminates | No | clear, resume, logout, prompt_input_exit, other |

**Config locations.** `~/.claude/settings.json` (all projects), `.claude/settings.json` (committed), `.claude/settings.local.json` (gitignored), managed policy settings, plugin `hooks/hooks.json`, and skill/subagent frontmatter. Entries merge across levels.

**Config format.** Three levels: event, then matcher group, then handlers.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "if": "Bash(rm *)",
            "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/block-rm.sh",
            "args": []
          }
        ]
      }
    ]
  }
}
```

**Matchers.**
- `"*"`, `""`, or omitted: matches everything.
- Only letters, digits, `_`, `-`, space, `,`, `|`: exact name, or a list separated by `|` or `,` (e.g. `Edit|Write`).
- Anything else: an unanchored JavaScript regex (e.g. `mcp__memory__.*`). Use `^...$` for whole-string.
- MCP tools are named `mcp__<server>__<tool>`; plugin servers `mcp__plugin_<plugin>_<server>__<tool>`.
- A matcher on an event without matcher support is ignored.

**Handler types and fields.**
- Common: `type`, `if` (permission-rule syntax such as `Bash(git *)` or `Edit(*.ts)`; tool events only; one rule), `timeout` (defaults: 600 for command/http/mcp_tool, 30 prompt, 60 agent), `statusMessage`, `once` (skill frontmatter only).
- `command`: `command` (required), `args` (exec form, no shell), `async`, `asyncRewake` (wakes Claude on exit 2), `shell` (`bash` or `powershell`), `onFailure` (`continue` or `block`).
- `http`: `url` (required), `headers` (supports `$VAR`/`${VAR}` with `allowedEnvVars`), `onFailure`. Body is the event JSON as POST.
- `mcp_tool`: `server`, `tool` (required), `input` (supports `${path}` substitution), `onFailure`.
- `prompt`: `prompt` (required, `$ARGUMENTS` placeholder), `model`. An LLM judges the condition.
- `agent`: same as prompt, but a subagent with tools such as Read, Grep, Glob. Marked experimental.

**stdin JSON.** Common fields: `session_id`, `prompt_id`, `transcript_path`, `cwd`, `scratchpad_dir`, `permission_mode`, `effort`, `hook_event_name`, plus `agent_id` and `agent_type` inside subagents. Tool events add `tool_name`, `tool_input`, `tool_use_id`. Example for PreToolUse:

```json
{
  "session_id": "abc123",
  "cwd": "/home/user/my-project",
  "permission_mode": "default",
  "hook_event_name": "PreToolUse",
  "tool_name": "Bash",
  "tool_input": { "command": "npm test", "timeout": 120000 },
  "tool_use_id": "toolu_01ABC123..."
}
```

SessionStart adds `model` and `source`. Per-event schemas beyond these were truncated in my fetch; **UNVERIFIED** in full. (2.1.345 added `model` and `context_window` to tool, permission, and Stop hook input.)

**Exit codes.**
- 0: success. If stdout is one JSON object, its fields apply. Plain-text stdout is added as context only on UserPromptSubmit, UserPromptExpansion, SessionStart, PostModelSwitch. Claude never sees stderr on exit 0.
- 2: blocking error on events that can block. Stderr is the reason fed to Claude. Exit 2 blocks even if the JSON says allow.
- Any other code: non-blocking error; action proceeds unless `onFailure: "block"`.
- Invalid JSON on stdout with exit other than 2: non-blocking.

**JSON output.**
- Universal: `continue` (default true; false ends the turn, does not by itself block PreToolUse), `stopReason`, `suppressOutput`, `systemMessage` (warning shown to user), `terminalSequence` (allowlisted OSC/BEL, e.g. desktop notifications).
- Top-level `decision: "block"` plus `reason` on UserPromptSubmit, UserPromptExpansion, PostToolUse, PostToolUseFailure, PostToolBatch, Stop, SubagentStop, ConfigChange, PreCompact.
- `hookSpecificOutput` requires `hookEventName`. Fields seen: `permissionDecision` (PreToolUse: `"allow"` or `"deny"`; `ask` and `defer` **UNVERIFIED**), `permissionDecisionReason`, `updatedInput` (no effect on Monitor), `additionalContext` (capped at 10,000 chars), `retry: true` on PermissionDenied.
- A `deny` from PreToolUse blocks the call even in bypassPermissions or with `--dangerously-skip-permissions`.

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "Destructive command blocked by hook"
  }
}
```

**Environment variables.** `CLAUDE_PROJECT_DIR` (directory session started in; use it for script paths), `CLAUDE_PLUGIN_ROOT`, `CLAUDE_PLUGIN_DATA`, `CLAUDE_PLUGIN_OPTION_<KEY>`, `CLAUDE_EFFORT`, `CLAUDE_CODE_REMOTE` (`"true"` in web sessions), `CLAUDE_CODE_BRIDGE_SESSION_ID`. **UNVERIFIED:** `CLAUDE_ENV_FILE` (not found in the fetched text).

**/hooks command.** The in-session `/hooks` command was not confirmed in the fetched pages. **UNVERIFIED.** The debug-logging section is referenced in the plugin troubleshooting docs, but I did not fetch it.

**Security.**
- Project hooks follow workspace trust. Project subagent frontmatter hooks run only after the trust dialog is accepted. `-p` sessions do not show the trust dialog (see section 9).
- Admins can set `allowManagedHooksOnly` to block user, project, local, and plugin hooks.
- `disableAllHooks` cannot disable managed hooks unless set at managed level.
- `if` is best-effort; enforce allow/deny with permissions, not hooks.
- Failures do not block by default. Use `onFailure: "block"` for policy hooks. A missing script or timeout otherwise lets the action proceed.
- Non-async command hooks must print only the JSON object to stdout; stray shell-profile output breaks parsing.
- HTTP hooks: `allowedHttpHookUrls` and `httpHookAllowedEnvVars` limit URLs and env interpolation.
- Cloud sessions do not read local `~/.claude/settings.json`.

**Practical examples.** Only the first JSON block is from the docs; the rest are EXAMPLE.

Config for a `.claude/settings.json` (PostToolUse auto-format and PreToolUse .env guard), EXAMPLE built from the verified format:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/block-env.sh" }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/format.sh" }
        ]
      }
    ]
  }
}
```

`.claude/hooks/block-env.sh` (EXAMPLE; `chmod +x`; uses jq, which the plugin doc example also uses):

```bash
#!/usr/bin/env bash
f=$(jq -r '.tool_input.file_path // empty')
case "$f" in
  *.env|*.env.*)
    echo "Blocked: edits to .env files are not allowed." >&2
    exit 2 ;;
esac
exit 0
```

`.claude/hooks/format.sh` (EXAMPLE; swap in your formatter, e.g. `npx prettier --write "$f"` for JS/TS, or `vendor/bin/pint "$f"` for PHP):

```bash
#!/usr/bin/env bash
f=$(jq -r '.tool_input.file_path // empty')
[ -n "$f" ] && [ -f "$f" ] && npx prettier --write "$f" >/dev/null 2>&1
exit 0
```

Run tests on Stop (EXAMPLE). Stop can block and continue the conversation. Keep it cheap and watch for loops: whether Stop input includes a `stop_hook_active` guard field is **UNVERIFIED**.

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          { "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/run-tests.sh", "timeout": 300 }
        ]
      }
    ]
  }
}
```

Desktop notification (EXAMPLE, Linux). The Notification event exists; the exact message field name in stdin is **UNVERIFIED**, so this reads it defensively:

```json
{
  "hooks": {
    "Notification": [
      {
        "hooks": [
          { "type": "command", "command": "notify-send 'Claude Code' \"$(jq -r '.message // \"Needs your attention\"')\"" }
        ]
      }
    ]
  }
}
```

**Prompt-based hook (EXAMPLE shape, verified fields):** `{ "type": "prompt", "prompt": "Does this command delete production data? Answer yes or no. $ARGUMENTS", "model": "haiku" }` on a PreToolUse matcher `Bash`.

---

## 4. MCP (Model Context Protocol)

**What it is.** MCP servers provide tools (and can provide resources and prompts) from outside Claude Code: issue trackers, databases, browsers, and so on. Servers run locally or as hosted services.

**Transports.**
- `stdio`: a local process Claude Code starts. Default for `claude mcp add`.
- `http`: recommended for remote servers. The JSON `type` also accepts `streamable-http`.
- `sse`: **deprecated**. Claude Code v2.1.265+ tries HTTP first and falls back to SSE.
- `ws`: persistent bidirectional connection; configure in `.mcp.json` or `claude mcp add-json` (not via `--transport`).

**Command syntax.**

```bash
# Remote HTTP (recommended)
claude mcp add --transport http <name> <url>

# Local stdio: options before --, server command after
claude mcp add [options] <name> -- <command> [args...]
```

| Option | Purpose |
|---|---|
| `--transport` (`-t`) | `http`, `sse`, `stdio` |
| `--scope` (`-s`) | `local` (default), `project`, `user` |
| `--env` (`-e`) | `KEY=value`, repeatable. Must not directly precede the server name |
| `--header` (`-H`) | e.g. `"Authorization: Bearer ..."` |
| `--callback-port` | Fixed OAuth callback port |
| `--client-id` | Pre-configured OAuth client ID |
| `--` | Separates Claude's options from the server command |

Other subcommands: `claude mcp list`, `claude mcp get <name>`, `claude mcp remove <name>`, `claude mcp add-json`, `claude mcp login <name>` (`--no-browser`), `claude mcp logout <name>`, `claude mcp reset-project-choices`, `claude mcp add-from-claude-desktop` (macOS and WSL). `claude mcp get` redacts secret headers and env values as `[REDACTED]` (2.1.346).

**Exact command to add Playwright MCP** (mcp-quickstart.md):

```bash
claude mcp add playwright -- npx -y @playwright/mcp@latest
```

Requires Node.js 18 or later. It drives the Chrome already installed; for another browser append `--browser firefox`. The first `claude mcp list` may show `Failed to connect` while npx downloads; retry.

**Scopes.**

| Scope | Loads in | Shared | Stored in |
|---|---|---|---|
| `local` (default) | Current project | No | `~/.claude.json` under the project path |
| `project` | Current project | Yes, via git | `.mcp.json` at project root |
| `user` | All projects | No | `~/.claude.json`, top-level `mcpServers` |

Precedence when one name appears in several scopes: local, then project, then user, then plugin-provided, then claude.ai connectors. Fields are not merged across scopes. Project-scoped servers need approval in interactive sessions; reset with `claude mcp reset-project-choices`.

**.mcp.json format.**

```json
{
  "mcpServers": {
    "api-server": {
      "type": "http",
      "url": "${API_BASE_URL:-https://api.example.com}/mcp",
      "headers": {
        "Authorization": "Bearer ${API_KEY}"
      }
    }
  }
}
```

- `${VAR}` expands; `${VAR:-default}` uses default when unset. Expansion works in `command`, `args`, `env`, `url`, `headers`.
- An unset variable without default warns and stays literal. An empty string counts as set.
- For remote servers, `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, `AWS_BEARER_TOKEN_BEDROCK`, `HTTPS_PROXY`, `NPM_TOKEN` expand to empty in `url`/`headers`, so a project cannot exfiltrate them. To pass one, copy it into a differently named variable.

Stdio example in `.mcp.json` (from the MCP quickstart):

```json
{
  "mcpServers": {
    "playwright": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    }
  }
}
```

**OAuth and /mcp.** Run `/mcp`, select the server, and authenticate in the browser. From the shell: `claude mcp login <name>`. Fixed callback port: `--callback-port 8080`. Servers without Dynamic Client Registration need `--client-id`. `claude -p` and Agent SDK runs cannot complete OAuth; authenticate interactively first.

**Popular servers** (from mcp.md examples, verified commands):

```bash
# GitHub (HTTP with a personal access token)
claude mcp add --transport http github https://api.githubcopilot.com/mcp/ \
  --header "Authorization: Bearer YOUR_GITHUB_PAT"

# Sentry (HTTP, OAuth; then run /mcp to sign in)
claude mcp add --transport http sentry https://mcp.sentry.dev/mcp

# Notion (HTTP)
claude mcp add --transport http notion https://mcp.notion.com/mcp

# PostgreSQL via DBHub (stdio; use a read-only DB user)
claude mcp add --transport stdio db -- npx -y @bytebase/dbhub \
  --dsn "postgresql://readonly:pass@prod.db.com:5432/analytics"

# Airtable (stdio with env var)
claude mcp add --env AIRTABLE_API_KEY=YOUR_KEY --transport stdio airtable \
  -- npx -y airtable-mcp-server

# Stripe (local scope, the default)
claude mcp add --transport http stripe https://mcp.stripe.com
```

Context7 and generic database command details beyond DBHub: **UNVERIFIED**.

**Context cost and tool search.** Each connected server adds its tool names and server instructions to every session. The MCP doc links a "Scale with MCP tool search" section and `ENABLE_TOOL_SEARCH`, but I did not fetch that section. **UNVERIFIED** in detail. Also **UNVERIFIED:** `MAX_MCP_OUTPUT_TOKENS`. The changelog (2.1.346) says background MCP tool results over 50,000 characters are saved to a file, and a tool can raise the limit with `anthropic/maxResultSizeChars`.

**Resources and prompts.** The docs describe referencing MCP resources with `@` mentions and running MCP prompts from the `/` menu. Syntax details were not fetched: **UNVERIFIED**.

**Timeouts.** `MCP_TIMEOUT` (server startup, ms; default 30 s), `MCP_TOOL_TIMEOUT` (tool execution; per-server `"timeout"` in `.mcp.json` overrides), `CLAUDE_CODE_MCP_TOOL_IDLE_TIMEOUT` (default 30 min stdio, 5 min HTTP/SSE/WS).

**Bare mode.** `claude --bare -p` does not start MCP servers from `.mcp.json`; only servers supplied with `--mcp-config` connect.

**Security.** Verify you trust each server. Servers that fetch external content expose you to prompt injection. Project `.mcp.json` approval is per server. Plugins can add servers too, so reviewing `.mcp.json` alone does not show every server a session can load (security.md).

---

## 5. Plugins and marketplaces

**What a plugin bundles.** Any mix of skills, agents, hooks, MCP servers, LSP servers, output styles, and more. Claude Code loads it as one unit.

**Plugin layout** (plugins/create.md, manifest-reference.md). Only `plugin.json` goes inside `.claude-plugin/`. Everything else sits at the plugin root.

```text
my-plugin/
├── .claude-plugin/
│   └── plugin.json        # manifest (only file in this folder)
├── skills/<name>/SKILL.md # default skills location
├── commands/*.md          # older form; prefer skills/
├── agents/*.md            # subagents
├── hooks/hooks.json       # top-level "hooks" key wrapper
├── .mcp.json              # MCP servers
├── .lsp.json              # LSP servers
├── output-styles/         # output styles
├── monitors/monitors.json
├── bin/                   # executables added to Bash PATH while enabled
└── scripts/               # your own files, referenced via ${CLAUDE_PLUGIN_ROOT}
```

**plugin.json.** `name` is the only required field. Components are namespaced under it, so a skill `hello` in plugin `my-first-plugin` runs as `/my-first-plugin:hello`.

Minimal manifest (from docs):

```json
{
  "name": "my-first-plugin",
  "description": "A greeting plugin to learn the basics",
  "version": "1.0.0",
  "author": {
    "name": "Your Name"
  }
}
```

Other fields (manifest-reference.md): `displayName`, `homepage`, `repository`, `license`, `keywords`, `defaultEnabled`, `dependencies`, `userConfig`, `skills`, `commands`, `agents`, `hooks`, `mcpServers`, `lspServers`, `outputStyles`, `experimental` (themes, monitors, evals), `engines` (v2.1.323+), `network`. Path values must start with `./`. Unknown top-level keys are stripped with a validation warning.

**Minimal working example (docs):**

```bash
mkdir -p my-first-plugin/.claude-plugin
# write plugin.json as above, then:
mkdir -p my-first-plugin/skills/hello
```

`my-first-plugin/skills/hello/SKILL.md`:

```markdown
---
name: hello
description: Greet the user with a friendly message
disable-model-invocation: true
---

Greet the user warmly and ask how you can help them today.
```

Then:

```bash
claude plugin validate ./my-first-plugin
claude --plugin-dir ./my-first-plugin
# inside the session:
/my-first-plugin:hello
```

**Local testing.** `--plugin-dir <dir-or-.zip>` (repeatable) loads for one session. `--plugin-url <zip-url>` loads from an archive. `CLAUDE_CODE_PLUGIN_DIRS` env var (v2.1.280+). `/reload-plugins` applies edits in a running session. `claude plugin init my-tool` scaffolds a plugin under `~/.claude/skills/my-tool/` that auto-loads each session as `my-tool@skills-dir`.

**Marketplace file.** `.claude-plugin/marketplace.json` at the marketplace root. Required: `name`, `owner` (object with `name`), `plugins` (array). Each plugin entry needs `name` and `source`.

Minimal marketplace (verified schema; EXAMPLE values):

```json
{
  "name": "my-team-tools",
  "owner": { "name": "My Team" },
  "plugins": [
    { "name": "my-first-plugin", "source": "./plugins/my-first-plugin" }
  ]
}
```

Plugin `source` forms: relative path (must start `./`), `github` (`repo`, `ref`, `sha`), `url` (git URL), `git-subdir` (`url`, `path`), `npm`, `archive` (zip over HTTPS with `sha256`), `command` (directory printed by a command). Pin with `sha` for reviewed commits.

**/plugin and CLI commands.**

```text
/plugin                                  # open the plugin manager (tabs: Discover, Installed, Marketplaces, Errors)
/plugin marketplace add owner/repo       # also: git URL, ./local-path, https://.../marketplace.json, owner/repo#v1.2.0
/plugin install commit-commands@claude-plugins-official
/plugin install deploy-helper --marketplace your-org/plugins   # add marketplace and install in one step (v2.1.275+)
/plugin marketplace list | update <name> | remove <name>
/plugin enable|disable|uninstall <plugin>
```

Shell equivalents:

```bash
claude plugin install formatter@your-org --scope project
claude plugin install deploy-helper --marketplace your-org/plugins   # v2.1.292+
claude plugin marketplace add anthropics/claude-plugins-official
claude plugin marketplace list
claude plugin marketplace update <name>
claude plugin marketplace remove <name>
claude plugin list
claude plugin details <name>                 # shows "Always-on" token cost
claude plugin update <plugin>@<marketplace>
claude plugin enable|disable|uninstall <plugin>@<marketplace> [--scope project]
claude plugin validate <path> [--strict]
claude plugin eval                           # plugin eval harness (see note below)
```

`/plugin install <name>@<marketplace>` installs at user scope immediately in v2.1.339+. `/plugin install <owner/repo>` installs from a git address (v2.1.337+). Open sessions load newly installed plugins without `/reload-plugins` (v2.1.339+).

**Install scopes.**
- User: enabled in every project; entry in `enabledPlugins` in `~/.claude/settings.json`.
- Project: enabled for all collaborators; entry in `.claude/settings.json` (commit it). Each collaborator still runs `claude plugin install ... --scope project` once per clone.
- Local: this repo only; entry in `.claude/settings.local.json`.
- Local overrides project, project overrides user.

**Official marketplace.** `claude-plugins-official` is added automatically on first interactive terminal start. Auto-update is on by default for official marketplaces and off for third-party and community ones.

**Auto-update.** Official and claude.ai-added marketplaces update by default. Others are off by default. Toggle per marketplace in `/plugin` > Marketplaces.

**Plugin eval.** `claude plugin eval` runs your test cases with and without the plugin and scores the difference (plugins/create.md links plugin-evals.md). This is covered in the embedded plugin-eval reference, not in the main docs map; that reference says the command is generally available.

---

## 6. Headless and programmatic use

**Basic.**

```bash
claude -p "Find and fix the bug in auth.py" --allowedTools "Read,Edit,Bash"
claude -p "What does the auth module do?"
cat build-error.txt | claude -p 'concisely explain the root cause of this build error' > output.txt
```

Exit code 0 on success, non-zero on failure. Invalid flags error to stderr before the run; in-run failures print the failure as the result on stdout.

**Output formats** (`--output-format`): `text` (default), `json` (result, session ID, metadata), `stream-json` (NDJSON events).

```bash
claude -p "Summarize this project" --output-format json | jq -r '.result'
claude -p "Explain recursion" --output-format stream-json --verbose --include-partial-messages
```

`stream-json` requires `--verbose` and `--include-partial-messages` for token deltas. The JSON result includes `total_cost_usd` and `session_id`. Find the final `result` message by `type`, because a task notification can follow it.

**Structured output.** `--json-schema` with `--output-format json`. The result is in `structured_output`. Check the field exists before using it; it is absent if the run declined or failed.

```bash
claude -p "Extract the main function names from auth.py" \
  --output-format json \
  --json-schema '{"type":"object","properties":{"functions":{"type":"array","items":{"type":"string"}}},"required":["functions"]}' \
  | jq '.structured_output'
```

**Permissions in unattended runs.**
- `--allowedTools "Bash(git commit *)"` uses permission-rule syntax. The space before `*` matters.
- `--permission-mode auto | dontAsk | acceptEdits`. `dontAsk` denies anything that would prompt.
- `--permission-prompts none` (v2.1.259+): denies anything that would prompt instead of waiting.
- Runs without an explicit mode start in Manual mode (v2.1.302+). A call that needs approval is denied unless a `PermissionRequest` hook or `--permission-prompt-tool` approves it.
- `--max-turns` and `--max-budget-usd` cap runs.

**Bare mode.** `claude --bare -p ...` skips auto-discovery of hooks, skills, commands, subagents, MCP servers, auto memory, and CLAUDE.md. Use it for CI and SDK calls. Without `--bare`, `-p` runs project hooks and connects project `.mcp.json` servers even in a folder you never trusted. Bare mode needs `ANTHROPIC_API_KEY` (subscription login is not used). Load context with `--append-system-prompt`, `--settings`, `--mcp-config`, `--agents`, `--plugin-dir`. Hooks in `--settings` or plugins loaded by flag do not run in bare mode.

**Continuing.** `claude -c -p "..."` continues the most recent conversation. `claude -r "<session>" "..."` resumes by ID or name. Capture an ID with `jq -r '.session_id'`.

**Scripts and CI.**

```bash
# review script
gh pr diff "$1" | claude -p \
  --append-system-prompt "You are a security engineer. Review for vulnerabilities." \
  --output-format json
```

`package.json` lint script from the docs: `"lint:claude": "git diff main | claude -p \"you are a typo linter. ...\""`. Piping the diff avoids needing Bash permission to read it.

**In-session commands under -p.** Skills and custom commands work when the prompt starts with `/skill-name`. Terminal-only commands such as `/login` do not. `/config key=value` changes a setting.

**Agent SDK (brief).** The same agent loop and tools as Claude Code, as packages: Python `claude-agent-sdk`, TypeScript `@anthropic-ai/claude-agent-sdk`. Docs: https://code.claude.com/docs/en/agent-sdk/overview.md (Python and TypeScript pages linked from headless.md). The SDK supports structured outputs, tool-approval callbacks, and native message objects. You host it yourself.

**Stop behavior.** SIGTERM exits with code 143 and leaves the in-progress turn unrecorded; send SIGINT first to end the turn cleanly.

---

## 7. GitHub and GitLab integration

**/install-github-app (quick setup).** Run inside a session in a github.com repo. Requires the GitHub CLI (`gh auth login`) and admin access to the repo. It walks you through installing the Claude GitHub App, choosing workflows (the @claude mention workflow and/or the PR review workflow), choosing a credential (subscription token or API key), and creating a PR with the workflow file. The secret is `ANTHROPIC_API_KEY` or `CLAUDE_CODE_OAUTH_TOKEN`. The command exits on gitlab.com or bitbucket.org remotes.

**Manual setup.** Install the GitHub App; add the secret; copy `examples/claude.yml` from the action repo into `.github/workflows/`. Required app permissions for the action: Contents, Issues, and Pull requests read and write. The app's shared permission set includes more (Actions, Checks, Workflows, and so on) because Code Review uses the same app.

**Action.** `anthropics/claude-code-action@v1`. The OAuth token is generated with `claude setup-token`.

**Key inputs** (action parameters table): `prompt` (plain text or a skill such as `/code-review:code-review`; omit for interactive mode), `claude_args` (CLI args such as `--max-turns 5 --model claude-sonnet-5`), `anthropic_api_key`, `claude_code_oauth_token`, `github_token`, `plugin_marketplaces` (newline-separated git URLs), `plugins` (newline-separated `name@marketplace`), `settings`, `trigger_phrase` (default `@claude`), `use_bedrock`, `use_vertex`, `use_foundry`, `allowed_bots`, `allowed_non_write_users`. Upgrading from `@beta`: `direct_prompt` becomes `prompt`; `mode` is removed (auto-detected).

**Workflow: respond to @claude mentions** (verbatim from github-actions.md):

```yaml
name: Claude Code
on:
  issue_comment:
    types: [created]
  pull_request_review_comment:
    types: [created]
jobs:
  claude:
    if: contains(github.event.comment.body, '@claude')
    runs-on: ubuntu-latest
    permissions:
      contents: write
      pull-requests: write
      issues: write
      id-token: write
      actions: read
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 1
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
```

Triggers: write the request in a comment as `@claude implement this feature...`. Use a complete word `@claude`, not `/claude`.

**Workflow: automated PR review** (verbatim from github-actions.md, uses the code-review plugin). Use `--comment` so findings post to the PR:

```yaml
name: Code Review
on:
  pull_request:
    types: [opened, synchronize, ready_for_review, reopened]
jobs:
  review:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: read
      issues: read
      id-token: write
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 1
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          plugin_marketplaces: "https://github.com/anthropics/claude-plugins-official.git"
          plugins: "code-review@claude-plugins-official"
          prompt: "/code-review:code-review --comment ${{ github.repository }}/pull/${{ github.event.pull_request.number }}"
          claude_args: '--allowedTools "mcp__github_inline_comment__create_inline_comment"'
```

On public repos GitHub withholds secrets from fork PRs, so the review runs only for same-repo branches. Claude skips drafts, closed PRs, and PRs that already have a Claude comment. For a no-workflow option, see Code Review (code-review.md; not fetched in detail).

**Workflow: scheduled run** (verbatim from github-actions.md; the model ID is as written in the docs):

```yaml
name: Daily Report
on:
  schedule:
    - cron: "0 9 * * *"
jobs:
  report:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      issues: read
      id-token: write
    steps:
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          prompt: "Generate a summary of yesterday's commits and open issues"
          claude_args: |
            --model claude-opus-5-5
            --allowedTools "mcp__github__list_commits,mcp__github__list_issues"
```

**Who can trigger.** Write access is required on issue and PR events (`allowed_non_write_users` plus your own `github_token` to widen). Bot actors are rejected unless listed in `allowed_bots`, which includes scheduled runs attributed to a bot. Scheduled workflows run only from the default branch, and GitHub disables public-repo schedules after 60 days of inactivity.

**Cloud providers.** `use_bedrock: "true"`, `use_vertex: "true"`, `use_foundry: "true"`, with OIDC; see github-actions-cloud-providers.md.

**Security and cost.** Never commit keys; store them as secrets. Grant least-privilege permissions. Set `--max-turns` in `claude_args`. Set job timeouts. Keep CLAUDE.md concise. Review Claude's changes before merging. A bot-authored push with the default `GITHUB_TOKEN` does not trigger other workflows; use a custom app token.

**Using `gh` from Claude Code.** Claude Code runs Bash, so `gh` works if authenticated. The docs' headless example pipes `gh pr diff "$1"` into `claude -p`. Allow it with `--allowedTools "Bash(gh pr diff *)"` or a similar rule.

**GitLab CI/CD (beta; maintained by GitLab).** Quick setup: add a masked `ANTHROPIC_API_KEY` variable under Settings > CI/CD > Variables, then add this job (verbatim core from gitlab-ci-cd.md, trimmed):

```yaml
stages:
  - ai

claude:
  stage: ai
  image: node:24-alpine3.21
  rules:
    - if: '$CI_PIPELINE_SOURCE == "web"'
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
  variables:
    GIT_STRATEGY: fetch
  before_script:
    - apk update
    - apk add --no-cache git curl bash
    - curl -fsSL https://claude.ai/install.sh | bash
    - export PATH="$HOME/.local/bin:$PATH"
  script:
    - /bin/gitlab-mcp-server || true
    - >
      claude
      -p "Task: ${AI_FLOW_INPUT:-'Review this MR and implement the requested changes'}"
      --permission-mode acceptEdits
      --allowedTools "Bash Read Edit Write mcp__gitlab"
      --debug
```

Mentions: `@claude` in an issue or MR comment works through a project webhook ("Comments (notes)") that calls the pipeline trigger API with `AI_FLOW_INPUT` and `AI_FLOW_CONTEXT`. Providers: Claude API, Amazon Bedrock (OIDC, `AWS_ROLE_TO_ASSUME`, `AWS_REGION`), Google Cloud's Agent Platform (Workload Identity Federation). Use `CI_JOB_TOKEN` or a Project Access Token (`GITLAB_ACCESS_TOKEN`) for GitLab API calls.

---

## 8. Parallel work

**Git worktrees (worktrees.md).**

```bash
claude --worktree feature-auth      # or: claude -w feature-auth
claude --worktree "#1234"           # branch from PR #1234, placed at .claude/worktrees/pr-1234
claude -p --worktree ...            # -p skips the trust check
```

- Path: `.claude/worktrees/<name>/` at the repo root. Branch: `worktree-<name>`. Omitted name generates one such as `bright-running-fox`.
- Add `.claude/worktrees/` to `.gitignore`.
- Interactive runs need workspace trust for that directory first.
- `.worktreeinclude` (gitignore syntax) copies gitignored files such as `.env` into new worktrees. Only gitignored files that match are copied:

```text
.env
.env.local
config/secrets.json
```

- `worktree.baseRef`: `"fresh"` (default; branch from the remote default branch) or `"head"` (branch from your current HEAD, including unpushed commits).
- Ask Claude "work in a worktree" and it uses `EnterWorktree`. Claude can also use `ExitWorktree`.
- Cleanup on exit: a clean unnamed worktree is removed automatically; work in it triggers a keep/remove prompt. Gitignored files are not checked, so copy out `.env` first.
- Subagent worktrees: `isolation: worktree` in agent frontmatter. Clean subagent worktrees are removed when the subagent finishes.
- Manual alternative:

```bash
git worktree add ../project-feature-a -b feature-a
cd ../project-feature-a && claude
git worktree list
git worktree remove ../project-feature-a
```

- Custom creation: `WorktreeCreate` and `WorktreeRemove` hooks replace git logic (for SVN, Perforce, and similar). `.worktreeinclude` is not processed when a hook is used. Enforcement: in an isolated session, Edit/Write into the main checkout is blocked, and git commands redirected into the main checkout are blocked.
- Permission approvals ("don't ask again") save to the main checkout's `.claude/settings.local.json` and apply to every worktree.

**Background sessions (agent-view.md; research preview).**

```bash
claude agents                                    # open agent view
claude --bg "investigate the flaky SettingsChangeDetector test"
claude --bg --name "flaky-test-fix" "investigate the flaky SettingsChangeDetector test"
claude --agent code-reviewer --bg "address review comments on PR 1234"
claude --resume <session-id> --bg "pick up where you left off..."
claude --bg --exec 'pytest -x'                   # shell command as a background job
claude agents --json                             # machine-readable; use this, not ~/.claude/jobs/
claude attach <id|name>
claude logs <id|name>
claude stop <id>            # alias: claude kill
claude respawn <id>         # or: claude respawn --all
claude rm <id>
claude daemon status
```

- `--bg` cannot be combined with `-p`.
- Dispatched sessions move into their own worktree under `.claude/worktrees/` before editing. Disable with `"worktree": { "bgIsolation": "none" }`.
- Session states: `working`, `blocked`, `done`, `failed`, `stopped`.
- Finished code is committed and pushed when a remote exists; it may open a draft PR. It never pushes to main or master, force-pushes, or merges.
- Agent view shortcuts: arrows to move, Enter or right to attach, Space for peek, left on empty prompt to detach, Ctrl+T to pin, Ctrl+X to stop (twice to delete), `?` for help.
- Send a running session to the background: `/background` (alias `/bg`), or left arrow on an empty prompt. `/fork` copies the conversation to a new background session.
- Idle unattached sessions stop after about an hour, unless pinned. Turn off with `disableAgentView` or `CLAUDE_CODE_DISABLE_AGENT_VIEW`.

**Agent teams.** Coordinating multiple teammates in parallel (agent-teams.md is in the docs map). Details **UNVERIFIED**.

**Cross-session messaging.** Lets Claude pass findings between sessions (cross-session-messaging.md in the map). Details **UNVERIFIED**.

**/batch.** Listed in this environment's command list as running 5–30 isolated worktree agents that each open a PR. The worktrees doc confirms `/batch` subagents and a WorktreeCreate-hook use for non-git repos (v2.1.281+). Exact behavior **UNVERIFIED** beyond that.

**Workflows and loops.** `workflows.md` (multi-agent fan-out with resume), `scheduled-tasks.md` (`/loop` and reminders), and `goal.md` (`/goal` keeps working until a condition is met) are in the docs map. Not fetched in detail: **UNVERIFIED**.

**Cloud sessions (claude-code-on-the-web.md).**
- Run on Anthropic-managed VMs (or a self-hosted environment). They keep running after you close your laptop and can be steered from any device.
- Plans: Pro, Max, Ultra, Team, and Enterprise seats with Claude Code. Not available on Bedrock, Vertex, or Foundry.
- Start from the terminal: `claude --cloud "Fix the authentication bug in src/auth/login.ts"`. Running `--cloud` with a session ID and `-p` queues a message into that session and exits.
- Move work back to the terminal: `claude --teleport` (session picker), `claude --teleport <session-id>`, or in a session `/teleport` (alias `/tp`). Run it from a checkout of the same repo, not a fork.
- Auto-fix pull requests: supported for cloud sessions (GitHub App).
- Plugins you install on your computer at user or local scope are not available in cloud sessions; use claude.ai plugins instead.
- Remote Control (remote-control.md) runs sessions on your own machine behind the web UI. Not fetched in detail.

**Desktop app.** Parallel sessions, each in its own worktree option (desktop.md, "Run a session in its own worktree" and "Work in parallel with sessions"). Exact UI steps **UNVERIFIED** beyond the worktree doc's references. The desktop app shares settings files with the terminal and VS Code on one machine.

---

## 9. Security best practices

**Permission modes** (security.md):
- Auto mode: a classifier reviews actions and blocks unsafe ones. Your explicit ask and deny rules still apply. Organizations can turn it off. It is the starting mode for interactive terminal and VS Code sessions.
- Manual mode: read-only start; asks before edits, commands, and network requests, and offers allow rules.
- Accept Edits: auto-approves file edits and common filesystem commands (`mkdir`, `touch`, `rm`, `mv`, `cp`, `sed`) inside the working directory.
- `dontAsk` denies anything that would prompt (good for locked-down CI).

**Built-in protections.** Sandboxed Bash (`/sandbox`); working-directory boundary for file tools; network command approval in Manual mode (curl and wget prompt by default); fail-closed matching; WebFetch uses a summary model call; secure credential storage (Keychain on macOS; mode 0600 file on Linux).

**Prompt injection.** Claude Code's safeguards are the permission system, network approval, and the sandbox. These do not stop every attack. Docs recommend: review suggested commands; avoid piping untrusted content straight into Claude; verify changes to critical files; use VMs for external web services; report suspicious behavior with `/feedback`. Content from MCP servers, web pages, and issues can carry injected instructions, so treat fetched content as data.

**MCP.** Trust only servers you chose. Project `.mcp.json` servers need approval. Plugins and user-scope servers add more servers that `.mcp.json` review will not show. Restrict servers in an org with managed MCP settings (managed-mcp.md). Use read-only DB users (see the DBHub example).

**Hooks.**
- Review hook scripts before adding them. Hooks run with your privileges.
- Use `onFailure: "block"` for policy hooks; default failures let actions proceed.
- Use exec-form `args` to avoid shell injection of paths.
- Admins: `allowManagedHooksOnly`, `disableAllHooks`. Audit settings changes with ConfigChange hooks.
- Cloud sessions ignore your local hooks.

**Permission rules.** Use `permissions.deny` for hard blocks (matched as written, so pair with sandbox network isolation for real enforcement). Use allow rules narrowly: `Bash(git commit *)` not `Bash`. Review with `/permissions`. Project settings can be committed; `.claude/settings.local.json` should stay private.

**Plugins and subagents.** Review a plugin before install (plugins/security.md; not fetched in detail). Subagents inherit tools unless you set `tools` and `disallowedTools`; grant the minimum. Plugin subagents ignore their own `hooks`, `mcpServers`, `permissionMode`.

**Headless and CI.** Without `--bare`, `claude -p` runs project hooks and connects project MCP servers, and shows no trust prompt. Use `--bare` in CI, `--permission-mode dontAsk` or `--permission-prompts none` for unattended runs, and `--allowedTools` with narrow rules. Store keys as masked CI variables or repo secrets. Cloud sessions run in an isolated VM and push through a proxy that rejects branch deletions and non-branch pushes.

**Trust.** Workspace trust dialog runs in interactive sessions in untrusted folders. Starting Claude Code in your home directory does not persist trust.

---

## 10. Recent changes and deprecations (changelog 2.1.337 to 2.1.346)

- `/release-notes` is renamed `/changelog` (2.1.345). The old name still works.
- `claude login` and `claude logout` now point to `claude auth login` and `claude auth logout` (2.1.345).
- BREAKING: `claude -p` and SDK runs exit 1 when a skill or custom command cannot build its prompt (2.1.346).
- BREAKING: `claude -p` and SDK runs end with `is_error: true` and exit 1 when auto mode cannot check an action. Opt out with `CLAUDE_CODE_DISABLE_UNCHECKED_ACTIONS_ERROR=1` (2.1.337).
- `claude -p` stops before continuing another account's or API key's session; use `--allow-account-switch` or `CLAUDE_CODE_DISABLE_ACCOUNT_DIALOG=1` (2.1.341).
- Skills, commands, and agents from a project or plugin with frontmatter over 64 KB no longer load (2.1.340).
- Hook input gained `model` and `context_window` for tool, permission, and Stop hooks (2.1.345). `built_in` added to MCP server details hooks receive (2.1.337).
- Background hooks in host `settings.json` run even when a project lists the same hook, so they may run twice (2.1.345).
- Plugins: `/plugin install name@marketplace` installs at user scope immediately; open sessions load new plugins without `/reload-plugins` (2.1.339). `claude plugin uninstall` and `/plugin` warn when saved secrets may not have been deleted (2.1.346).
- MCP: `claude mcp get` redacts secrets (2.1.346). `customHeadersHelper` setting (2.1.341). MCP background tool results over 50,000 characters are saved to a file (2.1.346).
- Background agents: finished agents stay ready up to 4 hours (2.1.341). `p` in `/workflows` resumes failed or stopped workflows (2.1.345).
- Desktop settings such as `chatTabEnabled` stop being accepted on December 17, 2026 and now warn at startup (2.1.340).
- Settings and env: `--callback-port` for MCP sign-in (2.1.341); numeric env vars: `64k` means 64000 and durations like `60s` are ignored (2.1.339).
- Subagents: `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` (2.1.217); `omitClaudeMd` (2.1.271); `autoCompactWindow` (2.1.296). Subagents resume automatically after a cloud session restarts (2.1.341).
- Linux sandbox now uses system `bwrap` and `socat` (2.1.346, breaking).

---

## 11. UNVERIFIED items (do not state as fact without checking)

- Full per-event hook input schemas beyond the common fields and SessionStart's `model`/`source`.
- `PermissionRequest` decision object; `permissionDecision` values `ask` and `defer`.
- `/hooks` in-session command.
- `CLAUDE_ENV_FILE` environment variable.
- Stop hook `stop_hook_active` guard field; Notification hook message field name.
- MCP tool search details, `ENABLE_TOOL_SEARCH`, `MAX_MCP_OUTPUT_TOKENS`; MCP resources (`@` mentions) and prompts-as-commands syntax; Context7 command.
- skill-creator docs page.
- Full CLI flag table (only flags seen in docs prose were confirmed: `-p`, `--output-format`, `--json-schema`, `--verbose`, `--include-partial-messages`, `--allowedTools`, `--permission-mode`, `--permission-prompts`, `--append-system-prompt`, `--bare`, `--settings`, `--mcp-config`, `--agents`, `--plugin-dir`, `--plugin-url`, `--add-dir`, `--worktree`/`-w`, `--bg`, `--agent`, `--continue`/`-c`, `--resume`/`-r`, `--cloud`, `--teleport`, `--max-turns`, `--max-budget-usd`, `--forward-subagent-text`, `--callback-port`, `--allow-account-switch`).
- Agent teams, workflows, scheduled tasks, goal, remote-control, cross-session messaging, desktop parallel-session UI, /batch details.
- plugins/security.md specifics and the full marketplace reference beyond the fields listed.
- The Playwright MCP tool names (for example `browser_navigate` is referenced in the Playwright walkthrough output, not in a schema).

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
