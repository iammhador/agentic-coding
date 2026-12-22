# Fact sheet: spec-driven development and parallel agents with Claude Code

Researched 2026-12-14 from primary sources: official GitHub repos, the npm registry, official docs sites, and local `git` 2.56.1 help. Anything I could not confirm from a primary source is marked **UNVERIFIED**. These tools change every few weeks, so check version numbers again before you record or publish.

---

## 1. OpenSpec (Fission AI)

### What it is
- An open-source (MIT) "spec layer" for AI coding assistants. You and the AI agree on specs (requirements and scenarios) before any code is written. Source: github.com/Fission-AI/OpenSpec README.
- The README states its philosophy as "fluid not rigid, iterative not waterfall, easy not complex, built for brownfield not just greenfield."
- It works through **skills** and supports "30+" AI tools, including Claude Code, Codex, Cursor and Kiro.
- npm package: `@fission-ai/openspec`. CLI binary: `openspec`. Docs: openspec.dev/docs. The docs source is in the repo under `docs-lab/`.

### Current version and timeline (npm registry)
| Version | Published | Note |
|---|---|---|
| 0.23.0 | 2026-01-21 | last 0.x |
| 1.0.0 | 2026-01-26 | "The OPSX Release" (breaking) |
| 1.17.0 | 2026-11-09 | deprecates command files |
| 2.0.0 | 2026-11-11 | skills only (breaking) |
| 2.1.0 | 2026-11-17 | global skills by default for new repos (breaking for setup scripts) |
| 2.2.0 | 2026-11-24 | `/openspec` router skill |
| 2.3.0 | 2026-12-02 | lifecycle actions (hooks) |
| 2.4.0 | 2026-12-11 | presets, dedicated store checkouts for parallel worktrees |
| 2.4.1 | 2026-12-12 | safer global skill updates (asks before discarding edits unless `--force`) |
| **2.4.2** | **2026-12-21** | **latest** as of 2026-12-22; Explore skill shortened, no CLI changes |

### Breaking changes to teach (very important: most online tutorials are out of date)
There have been three generations of slash commands:

1. **0.x (legacy):** `/openspec:proposal`, `/openspec:apply`, `/openspec:archive`. `openspec init` also generated `openspec/project.md`, `openspec/AGENTS.md`, and marker blocks in root `CLAUDE.md`/`AGENTS.md`. **1.0.0 removed all of these.** Its changelog says: "Old commands removed... Tool-specific instruction files (`CLAUDE.md`, `.cursorrules`, `AGENTS.md`, `project.md`) are no longer generated."
2. **1.x "OPSX":** `/opsx:explore`, `/opsx:new`, `/opsx:continue`, `/opsx:ff`, `/opsx:apply`, `/opsx:verify`, `/opsx:sync`, `/opsx:archive`, `/opsx:bulk-archive`, `/opsx:onboard` (later also `/opsx:propose`, `/opsx:update`). Project context moved from `project.md` into `openspec/config.yaml`.
3. **2.x (current): skills only.** "OpenSpec no longer writes `/opsx:*` command files." Each command became a skill with the same instructions. In Claude Code you invoke one as `/openspec-<name>`; in Codex the form is `$openspec-<name>`. Skills are written once to `.agents/skills/`, and Claude Code gets symlinks in `.claude/skills/`.
   - **2.1:** `openspec init --tools claude` now installs skills **globally** (`~/.agents/skills/`, linked into `~/.claude/skills/`). To commit them into the repo, use `openspec init --scope project --tools claude`.
   - `openspec update` replaces built-in skill folders wholesale. Edits you made inside them are lost, so save them first. `openspec update --dry-run` shows what will change.
   - Amazon Q Developer support was retired in 2.0 (the docs point to Kiro instead).
   - **2.3:** deterministic spec merging in the `openspec archive` CLI is in "maintenance mode". The docs recommend the archive **skill** when you work with an agent.
   - Quirk: the 2.3.0 changelog still mentions `/opsx:apply` and `/opsx:propose` even though 2.0 removed the command files. Treat those mentions as leftover wording. **UNVERIFIED** whether they mean anything more.

Old-to-new command mapping (from the "Upgrade to 2.0" doc):

| 1.x command | 2.x skill (Claude Code: `/` + name) |
|---|---|
| `/opsx:propose` | `openspec-propose` |
| `/opsx:explore` | `openspec-explore` |
| `/opsx:apply` | `openspec-apply-change` |
| `/opsx:update` | `openspec-update-change` |
| `/opsx:sync` | `openspec-sync-specs` |
| `/opsx:archive` | `openspec-archive-change` |
| `/opsx:new` | `openspec-new-change` |
| `/opsx:continue` | `openspec-continue-change` |
| `/opsx:ff` | `openspec-ff-change` |
| `/opsx:verify` | `openspec-verify-change` |
| `/opsx:bulk-archive` | `openspec-bulk-archive-change` |
| `/opsx:onboard` | `openspec-onboard` |

### Install
```bash
# Standalone (macOS/Linux), no Node needed
curl -fsSL https://openspec.dev/cli/install.sh | sh
# Windows PowerShell
irm https://openspec.dev/cli/install.ps1 | iex
# npm (requires Node.js >= 22.20.0, matches package.json "engines")
npm install -g @fission-ai/openspec@latest
# Homebrew
brew install openspec
```
Upgrade with `openspec install` (standalone), `npm install -g @fission-ai/openspec@latest`, or `brew upgrade openspec`. Then run `openspec update` to refresh the skills.

Telemetry: it collects anonymous command names and the version. Opt out with `openspec config set telemetry.enabled false`, `OPENSPEC_TELEMETRY=0`, or `DO_NOT_TRACK=1`.

### `openspec init`
```bash
cd your-project
openspec init                              # interactive tool picker
openspec init --tools claude               # no prompts; skills installed globally (2.1+ default)
openspec init --scope project --tools claude   # commit skills into the repo
openspec init --tools none                 # only create openspec/ folder
```
Other flags: `--force`, `--profile core|custom`, `--language <lang>`, `--no-animation`, `--copilot-cloud`. Re-running init is safe: it prints `Refreshed` and adds any newly selected tools.

Example output with project scope (from the docs):
```
Created: Claude Code
7 skills in .agents/skills/ (also in .claude/skills/)
Config: openspec/config.yaml (schema: spec-driven)
Getting started:
  Start your first change: /openspec-propose "your idea"
```

### Folder structure created (current, 2.x)
```
openspec/
├── config.yaml     project settings and context for the AI (replaces legacy project.md)
├── specs/          source-of-truth specs (one folder per capability: specs/<capability>/spec.md)
└── changes/        in-flight changes
    └── archive/    completed changes move here, date-prefixed (YYYY-MM-DD-<name>)

.agents/skills/     (only with --scope project; otherwise ~/.agents/skills/)
├── openspec/                      router: "ask for anything"
├── openspec-explore/
├── openspec-propose/
├── openspec-apply-change/
├── openspec-update-change/
├── openspec-sync-specs/
├── openspec-archive-change/
├── (optional) openspec-verify-change/, openspec-bulk-archive-change/, ...
.claude/skills/openspec-*  -> symlinks to .agents/skills/openspec-*
```
- **No `project.md` or `AGENTS.md` in current versions.** If a legacy `openspec/project.md` exists, init keeps it and prints a prompt you can give the AI to migrate its content into `config.yaml`.
- `config.yaml` fields: `schema` (required; the default is `spec-driven`), `context` (free text injected into every artifact, max 50KB), `rules` (per-artifact extra rules), `operations` (guidance for apply/archive), plus advanced ones: `store`, `references`, `skillsScope`, `lifecycle`, `presets`.

```yaml
schema: spec-driven
context: |
  Next.js 15 app, TypeScript, Postgres via Prisma. Tests with Vitest.
rules:
  proposal:
    - Keep proposals under 500 words
```

### Skills (the slash commands in Claude Code)
**Default ("core") profile:** `/openspec-explore`, `/openspec-propose`, `/openspec-apply-change`, `/openspec-update-change`, `/openspec-sync-specs`, `/openspec-archive-change`. The `/openspec` router is always installed.
**Optional (expanded) workflows:** `/openspec-new-change`, `/openspec-continue-change`, `/openspec-ff-change`, `/openspec-verify-change`, `/openspec-bulk-archive-change`, `/openspec-onboard`. Enable them with `openspec config profile`, then `openspec update`.

| Skill | What it does |
|---|---|
| `openspec` | Router: answers questions such as "where does add-auth stand?" or runs steps in order ("verify add-auth, then archive it") |
| `openspec-explore` | Thinking partner. Reads code and weighs options. Writes no code |
| `openspec-propose` | Creates `openspec/changes/<name>/` with proposal, spec deltas, design and tasks in one step. Stops before implementing |
| `openspec-apply-change` | Implements tasks and checks off `- [ ]` to `- [x]` in tasks.md |
| `openspec-update-change` | Revises planning artifacts and checks them for coherence |
| `openspec-sync-specs` | Merges a change's spec deltas into `openspec/specs/` |
| `openspec-archive-change` | Moves a finished change into `changes/archive/` (and syncs specs) |
| `openspec-verify-change` | Checks that the implementation matches the plan (optional) |

### Workflow
The current docs describe it as "fluid, not phase-locked", but the default path is still:

**explore (optional) → propose → review the plan → apply → (verify) → archive**

Drafting order inside a change (spec-driven schema): `proposal` first; then `specs` and `design` in either order; `tasks` needs both; apply starts once `tasks.md` exists. `design.md` is optional and only written for cross-cutting, risky or ambiguous changes. A change with no behaviour change (refactor, docs) sets `skip_specs: true` in `.openspec.yaml`.

The README recommends clearing context before implementation ("context hygiene").

### CLI commands (terminal)
| Command | Purpose |
|---|---|
| `openspec init` / `openspec update` | set up / refresh skills |
| `openspec config [path\|list\|get\|set\|unset\|reset\|edit\|profile]` | global config |
| `openspec list` | active changes (`--specs`, `--archived`, `--all`, `--json`) |
| `openspec show <name>` | print a change (its proposal.md) or a spec (`--json`, `--diff`, `--type change\|spec`) |
| `openspec view` | one-screen dashboard |
| `openspec validate <name>` | structural checks (`--all`, `--changes`, `--specs`, `--strict`, `--json`) |
| `openspec archive <name> -y` | archive and merge deltas into specs (`--skip-specs`, `--no-validate`) |
| `openspec new change <name>` | scaffold an empty change folder (writes only `.openspec.yaml`) |
| `openspec status [--change <name>]` | artifact completion status |
| `openspec instructions ...` | instructions the agent fetches (mostly agent-facing) |
| `openspec schemas` / `schema` / `templates` / `preset` / `lifecycle` | customization |
| `openspec store` / `doctor` / `context` / `workset` | multi-repo "Stores" (beta) |
| `openspec version` / `install` / `feedback` / `completion` | utilities |
| `openspec change` / `openspec spec` | **deprecated** noun forms |

Example archive output (from the docs):
```
Task status: ✓ Complete
Specs to update:
  api: update
Applying changes to openspec/specs/api/spec.md:
  + 1 added
Totals: + 1, ~ 0, - 0, → 0
Specs updated successfully.
Change 'add-rate-limit' archived as '2026-08-11-add-rate-limit'.
```

### File formats (spec-driven schema templates)
A change folder:
```
openspec/changes/add-user-auth/
├── .openspec.yaml      # schema: spec-driven / created: <date>
├── proposal.md
├── specs/user-auth/spec.md   # one delta spec per capability, must be named spec.md
├── design.md                 # optional
└── tasks.md
```

**proposal.md**: `## Why` (1–2 sentences), `## What Changes` (bullets; mark breaking changes with **BREAKING**), `## Capabilities` (`### New Capabilities` / `### Modified Capabilities`, each listed as a kebab-case capability path), `## Impact`.

**Delta spec (`specs/<capability>/spec.md`)**: section headers are
- `## ADDED Requirements`: new behaviour
- `## MODIFIED Requirements`: changed behaviour. You **must paste the entire requirement block**, header text matching exactly; partial content loses detail at archive time
- `## REMOVED Requirements`: each must include `**Reason**` and `**Migration**`
- `## RENAMED Requirements`: `FROM:`/`TO:` format
- New capabilities only: start with `## Purpose` (50+ characters)

Requirement and scenario rules:
- `### Requirement: <name>`, then text written with SHALL/MUST
- `#### Scenario: <name>` uses **exactly 4 hashes**. The template warns that 3 hashes or bullets "will fail silently"
- Each scenario needs a `- **WHEN**` (or GIVEN) step and a `- **THEN**` step
- Every requirement needs at least one scenario
- Requirement description should be 500 characters or fewer (a warning; it fails only with `--strict`)

**design.md**: `## Context`, `## Goals / Non-Goals`, `## Decisions` (with alternatives), `## Risks / Trade-offs`, and optionally Migration Plan and Open Questions.

**tasks.md**: numbered groups with checkboxes. A box holding only `x` or `X` counts as done; `- [~]`, `- [-]` and `- []` count as unfinished. Each task should say how it will be verified.
```md
## 1. Setup
- [ ] 1.1 Create module and verify files exist
## 2. Core
- [ ] 2.1 Implement export and verify export test passes
```

### Tiny worked example (current 2.x syntax)
In Claude Code chat:
```
/openspec-propose add-dark-mode
```
This creates `openspec/changes/add-dark-mode/specs/theme/spec.md`:
```md
## Purpose

Lets users choose a light or dark colour theme for the app.

## ADDED Requirements

### Requirement: Theme selection
The app SHALL let users switch between light and dark themes,
defaulting to the system preference.

#### Scenario: User toggles dark mode
- **WHEN** the user clicks the theme toggle
- **THEN** the app switches to dark mode and persists the choice
```
Then:
```bash
openspec validate add-dark-mode --strict   # terminal: check structure
```
```
/openspec-apply-change add-dark-mode       # Claude implements tasks, ticks tasks.md
/openspec-archive-change add-dark-mode     # moves to changes/archive/YYYY-MM-DD-add-dark-mode/, updates openspec/specs/theme/spec.md
```
(The spec block above is adapted from the README example. The `## Purpose` line is added because the schema requires one for new capabilities.)

### Relevant to parallel work
- 2.4.0: "Worktrees and clones can now use separate store checkouts, allowing agents to work in parallel without writing to the same planning files." Enable it with `checkout: dedicated` in the store configuration, and manage checkouts with `openspec store bind` / `unbind`. This applies to the **Stores** (beta) multi-repo setup.
- Inside a single repo, each worktree has its own copy of `openspec/` (it is versioned with the code). Parallel changes therefore live in separate `changes/<name>/` folders and merge back through git.

---

## 2. Other spec-driven tools (comparison)

### GitHub Spec Kit (github.com/github/spec-kit)
- Open-source toolkit. Latest release: **v1.5.0** (2026-12-09). It needs Python 3.11+ and `uv`, and runs on Linux, macOS and Windows.
- Install and init: `uv tool install specify-cli`, then `specify init my-project --integration claude` (the Claude Code integration key is `claude`). The README example uses `--integration copilot`. Whether the older `--ai claude` flag still works is **UNVERIFIED**; current docs only show `--integration`.
- Core SDD commands, now hyphenated skills: `/speckit-constitution` → `/speckit-specify` → (`/speckit-clarify`) → `/speckit-plan` → (`/speckit-checklist`) → `/speckit-tasks` → (`/speckit-analyze`) → `/speckit-implement` → `/speckit-converge`. You repeat implement and converge until it reports `Converged`.
  - In Claude Code they are installed as `.claude/skills/speckit-<command>/SKILL.md` and invoked as `/speckit-specify`.
  - The reference docs also use dotted notation (`/speckit.specify`). The original 2025 commands `/specify`, `/plan`, `/tasks` are an older generation, so don't teach those as current.
- Optional extensions: `specify extension add bug` (bug-fix flow) and `specify extension add assess` (idea assessment). It also has presets, workflows, bundles and catalogs.
- Git is not required. Numbered feature branches (for example `001-feature-name`) come from an opt-in **git extension**. The active feature is tracked in `.specify/feature.json`. Exact paths such as `.specify/memory/constitution.md` and `specs/001-name/` are **UNVERIFIED** against current docs.
- OpenSpec's own README describes Spec Kit as "thorough but heavyweight... rigid phase gates, lots of Markdown, Python setup". That is a competitor's opinion; present it as such.

### Kiro-style specs (kiro.dev, AWS)
- Each spec has three files: `requirements.md` (or `bugfix.md` for bugfix specs), `design.md` and `tasks.md`. They are stored in the project under `.kiro/specs/`, and Kiro recommends committing them.
- Requirements use EARS notation: `WHEN [condition/event] THE SYSTEM SHALL [expected behavior]`.
- Spec types: **Feature specs** (Requirements-First: requirements → design → tasks, or Design-First: design → requirements → tasks), **Bugfix specs** (current, expected and unchanged behaviour), and a **Quick Spec** that generates all three files in one pass without approval gates.
- Running all tasks groups independent tasks into dependency "waves". Tasks inside a wave run concurrently.
- "Steering" files (`.kiro/steering/*.md`) are persistent project rules, similar to CLAUDE.md. OpenSpec 2.x can also install its skills into Kiro.

---

## 3. Conductor (conductor.build)

### What it is and who makes it
- Its docs say Conductor lets you "Create parallel Claude Code, Codex, and Cursor agents in isolated workspaces," then "review and merge their changes." It currently runs Claude Code, Codex, Cursor, OpenCode, Muse Code and Antigravity agents.
- Company: the Terms name **Melty Labs, Inc.**; the Privacy Notice names "Melty, Inc." **Conductor is now part of Meta.** The site footer reads "Conductor from Meta © 2026 Meta", and an `/announcement` page is titled "Conductor is joining Meta". That page originally said Conductor Cloud would shut down, but the sentence is now struck through and replaced with "Plans have changed! We'll still be developing Conductor." The announcement date is **UNVERIFIED** (not shown on the page).
- Launched July 2025, per the announcement. Latest release: **0.105.0** (2026-12-11), from the official changelog.
- The app bundles its own installation of Claude Code, Codex and Muse Code. By default it uses the auth already on your machine (a Claude Pro/Max login or an API key).

### Platform support
- The install doc says "Conductor is available for macOS" and "Conductor is not available for Windows or Linux yet." There is also an iOS app.
- Apple Silicon vs Intel requirement: **UNVERIFIED** (not stated on the install page).
- Prerequisites it checks at launch: GitHub CLI auth (`gh auth status`), plus at least one agent login (`claude /login`, `codex login`, or a Cursor API key).
- **Conductor Cloud:** cloud workspaces in Vercel sandboxes (4 vCPU, 8 GB RAM, Amazon Linux 2023, us-east-1). GitHub repos only. Chat data is stored on Conductor's servers, unlike local mode. It requires Pro, Team or Enterprise. Whether it keeps running long term after the Meta announcement is **UNVERIFIED**.

### How workspaces work
- One workspace = one task or PR, with its own branch, working tree, terminal, diff and app processes. The docs say "Conductor creates these separate checkouts with Git worktrees."
- Location: "usually created under `~/conductor/workspaces/<repo name>/<workspace name>`". Each workspace is named after a city (for example `warsaw-v2`). New workspaces branch from the configured base branch (for example `origin/main`) after fetching `origin`, and the agent is told to rename the branch to match the work.
- Workspaces start from **tracked files only**. Gitignored files (.env, node_modules, local DBs) are not there.
- A `.context/` folder (gitignored) holds notes and handoffs.
- The docs warn: "Workspace isolation is development isolation, not a security boundary." Agents run unsandboxed with your user permissions.

### Setup scripts, run actions, archive scripts
- Configured in the app (Settings > Repositories > repo > **Scripts** tab), saved per user rather than in the repo. To share them, the docs suggest committing `./script/conductor-setup.sh` and pointing the setting at it.
- **Setup script** runs after the workspace is created. Docs example:
  ```bash
  pnpm install
  cp "$CONDUCTOR_ROOT_PATH/.env" .env
  pnpm run build
  ```
- **Files to copy / `.worktreeinclude`:** copies gitignored files that match patterns (default `.env*`). A committed `.worktreeinclude` at the repo root wins over the app setting. It uses the same format Claude Code uses.
- **Actions (Run button):** long-running commands, for example `pnpm dev --port $CONDUCTOR_PORT`. Each workspace gets 10 ports, `CONDUCTOR_PORT`…`CONDUCTOR_PORT+9`. "Nonconcurrent" run mode stops the same action in other workspaces, which helps when they share a fixed port, a local DB or a Docker stack.
- **Archive script** runs before a workspace is archived, to clean up outside resources.
- Env vars: `CONDUCTOR_WORKSPACE_PATH`, `CONDUCTOR_ROOT_PATH`, `CONDUCTOR_WORKSPACE_NAME`, `CONDUCTOR_PORT`.
- Any `conductor.json` config file is **UNVERIFIED**; the current docs say scripts live in the UI.

### Review and merge flow
- Diff Viewer (⌘⇧D): inline comments become attachments you can send back to the agent. A "Review" action asks for an agent review. The Checks tab shows git status, CI, deployments, comments and todos.
- Then **Create PR → watch checks → merge → archive workspace**. You can create workspaces from a branch, PR, GitHub issue or Linear issue (⌘⇧N).

### Pricing
- The docs FAQ ("How does Conductor make money?") says: "Right now we don't... for now we're focused on making Conductor an amazing free tool."
- The Cloud FAQ refers to **Pro, Team and Enterprise** plans. Team is invite-only. No extra fee for cloud compute "right now", but usage-based pricing is planned.
- No dollar prices appear on any official page. Third-party price figures are **UNVERIFIED**.

### Linux alternatives for parallel agents
1. **Claude Code built-in worktrees (works on Linux):**
   - `claude --worktree feature-auth` (or `-w`) creates `<repo>/.claude/worktrees/feature-auth/` on branch `worktree-feature-auth`. With no name, Claude generates one (for example `bright-running-fox`).
   - `claude -w feature-auth --tmux` creates a tmux session for the worktree (`--tmux=classic` for plain tmux).
   - `claude --worktree "#1234"` branches from PR #1234.
   - Add `.claude/worktrees/` to `.gitignore`. Use a `.worktreeinclude` file (gitignore syntax) to copy `.env` and similar files into each new worktree.
   - Setting `worktree.baseRef`: `"fresh"` (default: the remote default branch) or `"head"` (your current HEAD).
   - On exit: a clean worktree is removed automatically. If it holds work, Claude asks whether to keep or remove it. **Gitignored files such as .env do not count as work and can be lost.**
   - Subagents can run in their own worktree (`isolation: worktree` in agent frontmatter). `/batch` splits a large change across 5–30 worktree-isolated subagents. `WorktreeCreate`/`WorktreeRemove` hooks replace the git logic, for example for SVN.
   - You can also ask Claude mid-session to "work in a worktree", which uses the `EnterWorktree` tool.
2. **Background agents / agent view (local, research preview):**
   - `claude agents` opens one screen to dispatch and monitor background sessions. `claude --bg "task"` starts one from the shell; `/bg` or `←` backgrounds the current session.
   - Before editing, each background session moves into its own worktree under `.claude/worktrees/`. Turn this off with `worktree.bgIsolation: "none"`.
3. **Agent teams:** coordinated sessions with a lead and a shared task list. Experimental and disabled by default. Teammates are **not** isolated in worktrees.
4. **Claude Code on the web / cloud sessions:**
   - Runs on Anthropic-managed VMs and keeps going after you close the laptop. Plans: Pro, Max, Ultra, Team, and Enterprise seats with Claude Code.
   - Start from claude.ai/code, mobile, the desktop app, or `claude --cloud "task"` (`--remote` is a deprecated alias). Pull a session down with `claude --teleport`.
   - Needs GitHub access (the GitHub App or `/web-setup`). **Projects** (public beta) start and track parallel cloud "threads".
5. **Claude Desktop:** parallel sessions with their own worktrees, available for macOS and Windows, with Linux in **beta** (install with apt).
6. **Plain `git worktree` + tmux:** see section 4. It works with any agent CLI. tmux layout is up to you; there is no official recipe.

---

## 4. Plain git worktree for parallel agents

Command synopsis (from `git worktree -h`, git 2.56):
```
git worktree add [-f] [--detach] [--checkout] [--lock [--reason <string>]] [--orphan] [(-b | -B) <new-branch>] <path> [<commit-ish>]
git worktree list [-v | --porcelain [-z]]
git worktree lock [--reason <string>] <worktree>
git worktree move <worktree> <new-path>
git worktree prune [-n] [-v] [--expire <expire>]
git worktree remove [-f] <worktree>
git worktree repair [<path>...]
git worktree unlock <worktree>
```

### Typical session
```bash
# from the main checkout (repo needs at least one commit)
git worktree add ../myapp-auth -b feat/auth          # new branch from current HEAD
git worktree add ../myapp-billing -b feat/billing origin/main   # new branch from a given base
git worktree add ../myapp-fix fix-issue-456           # existing branch

git worktree list                                     # see all checkouts + branches

# one agent per worktree, e.g. in tmux windows
tmux new-session -d -s agents -n auth    -c ../myapp-auth    'claude'
tmux new-window      -t agents -n billing -c ../myapp-billing 'claude'
tmux attach -t agents

# when done: merge/PR the branch, then
git worktree remove ../myapp-auth                     # refuses if dirty; -f to force, -f -f if locked
git branch -d feat/auth
git worktree prune -n                                 # dry run: stale entries for dirs deleted by hand
git worktree prune
```
(The tmux lines are a suggested pattern, not from an official source.)

### Pitfalls (with fixes)
- **Same branch in two worktrees:** git refuses to check out a branch that another worktree already has (unless you pass `--force`). Give each agent its own branch. Conductor and Claude Code docs note the same rule.
- **`.env` and other gitignored files are missing:** a new worktree has tracked files only. Copy them in a setup script (`cp ../myapp/.env .env`) or use `.worktreeinclude`, which Claude Code and Conductor both read. Claude Code's exit cleanup ignores gitignored files, so a worktree it removes can take your `.env` edits with it. Never edit secrets only inside a worktree.
- **`node_modules` / venvs / build output:** these are not shared, so every worktree needs its own install (`npm ci`, `pnpm install`, `uv sync`). Both the Conductor and Claude Code docs say to install in the setup step rather than copy dependency folders. It costs disk space and time. pnpm's content-addressable store makes repeat installs cheaper (general practice, not from the sources above).
- **Ports:** two dev servers on `:3000` will clash. Give each worktree a port offset (for example `PORT=3001`) or use a per-workspace variable such as Conductor's `CONDUCTOR_PORT` (+0…+9).
- **Databases and Docker:** a shared local DB means migrations and seed data from one branch break another. Use one database or schema per worktree (for example `DATABASE_URL=.../myapp_auth`), SQLite files per worktree, or a separate Docker Compose project name per worktree (`docker compose -p myapp-auth up`). Conductor's "Nonconcurrent" mode exists for this case. (Compose `-p` is standard Docker behaviour, not from the sources above.)
- **Shared `.git`:** history, refs, stashes, hooks and config are shared across worktrees. A `git gc`, a hook, or a branch deletion affects every worktree. In Claude Code, "don't ask again" Bash approvals made in a worktree are saved to the main checkout's `.claude/settings.local.json` and apply to all worktrees.
- **Isolation is not security:** agents in worktrees can still write anywhere your user can. Claude Code blocks edits and git commands aimed at the main checkout but notes that `cp` or scripts can still reach it. Use sandboxing or permissions for real containment.
- **Stale entries:** if you `rm -rf` a worktree directory instead of `git worktree remove`, run `git worktree prune`. Locked worktrees (Claude Code locks the ones it creates for agents) need `git worktree unlock` first.
- **Merge conflicts come later:** parallel branches that touch the same files conflict at merge time. Split work by area or file ownership. The Claude Code docs give the same advice for agent teams.
- **Token and usage cost:** each parallel session uses your plan quota independently (Claude Code docs).

---

## Sources
- OpenSpec: https://github.com/Fission-AI/OpenSpec (README.md, CHANGELOG.md, docs-lab/start/setup.md, docs-lab/reference/cli.md, docs-lab/reference/skills.md, docs-lab/reference/schemas/spec-driven/index.md, docs-lab/help/upgrade-to-2.md, docs-lab/help/upgrade-to-2-1.md, docs-lab/reference/configuration/config-yaml.md, docs-lab/reference/supported-tools.md); https://registry.npmjs.org/@fission-ai/openspec ; https://openspec.dev/docs
- Spec Kit: https://github.com/github/spec-kit (README, releases API); https://github.github.io/spec-kit/reference/agentic-sdd.html ; https://github.github.io/spec-kit/integrations/claude.html ; https://github.github.io/spec-kit/integrations/index.html ; https://github.github.io/spec-kit/quickstart.html
- Kiro: https://kiro.dev/docs/specs/ ; https://kiro.dev/docs/specs/feature-specs/ ; https://kiro.dev/docs/configuration/ ; https://kiro.dev/docs/crew/capabilities/steering/
- Conductor: https://www.conductor.build (home, /announcement, /terms, /privacy, /changelog); /docs/installation ; /docs/first-workspace ; /docs/concepts/workflow ; /docs/concepts/workspaces-and-branches ; /docs/concepts/git-worktrees ; /docs/reference/scripts ; /docs/reference/files-to-copy ; /docs/faq ; /docs/cloud/faq
- Claude Code: https://code.claude.com/docs/en/worktrees ; /agent-view ; /agents ; /claude-code-on-the-web ; /cli-reference ; /common-workflows ; /desktop
- git: `git worktree -h` and `git help worktree` (git 2.56.1); https://git-scm.com/docs/git-worktree

---

## Update 2026-12-22: OpenSpec 2.4.2

- **2.4.2 (2026-12-21), patch:** the Explore skill (`/openspec-explore`) is less than half its previous length (about 1,400 words instead of 3,300). Steps for creating a change, and for a project not set up for OpenSpec, moved into reference files the agent reads only when needed. Explore still never writes code and still asks before writing planning files. Rules for stores, custom schemas and Create lifecycle actions are kept. Run `openspec update` after upgrading to refresh installed skills. No CLI commands, flags, skill names or file layouts changed. Source: https://github.com/Fission-AI/OpenSpec/releases/tag/v2.4.2 and the repo's `CHANGELOG.md`.
- **2.4.1 (2026-12-12), recorded for completeness:** `init` and `update` now ask before discarding edits to **global** skills unless you pass `--force`; dry runs report global skill changes separately. `openspec init --scope project` saves the choice in the project config. Source: OpenSpec `CHANGELOG.md`.
