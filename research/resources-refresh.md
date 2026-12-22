# Tools and links refresh, December 2026

Checked on 2026-12-22. Previous check: 2026-12-14. Proposals are in `research/resources-refresh.json`; nothing in `data/` was edited.

Method: every URL was fetched with `curl -sS -o /dev/null -L -w "%{http_code} %{url_effective}"` and a desktop Chrome user agent. A test against a made-up path on code.claude.com, github.com and claude.com returned a real 404, so a 200 on those sites means the page exists. No site blocked curl with a Cloudflare 403 during this check.

## Summary

- Existing links checked: 174. Broken (4xx/5xx): 0. Moved to a different path: 3 (fixes proposed). Other redirects: 3 (no change needed).
- Fixes: 5 (3 URL changes, 2 missing install commands added). Removals: 0.
- Directory additions: 76 items across 12 categories, 4 of them new.
- Lesson additions: 39 links across 31 lessons.
- Deep-dive docs additions: 20 links across 10 modules; every module now has at least 4.
- Proposed URLs checked: 100. All return 200 at the exact URL given (no redirects).

## Fixes

| File | Old | New | Why |
|---|---|---|---|
| data/resources-m16.json | https://code.claude.com/docs/en/champion-kit | https://claude.dev/champion-kit/ | 308 redirect: the docs page moved to the claude.dev blog (lesson m16-3). |
| data/resources-m15.json | https://laravel.com/docs/12.x/upgrade | https://laravel.com/php/docs/12.x/upgrade | Redirect: Laravel docs moved under /php/docs/. Kept 12.x because lesson m15-5 uses the 11 to 12 upgrade as its example; Laravel 13 is now current (see notes). |
| data/resources-m15.json | https://laravel.com/docs/12.x/testing | https://laravel.com/php/docs/testing | Redirect: Laravel docs moved under /php/docs/. The unversioned path always serves the current release (13.x), and testing advice is not tied to the lesson's upgrade example. |
| data/resources.json | (no `cmd` on Notion MCP) | `claude mcp add --transport http notion https://mcp.notion.com/mcp` | Directory item had no install command. Source: developers.notion.com/guides/mcp/get-started-with-mcp (Claude Code section). |
| data/resources.json | (no `cmd` on Supabase MCP) | `claude mcp add --scope project --transport http supabase "https://mcp.supabase.com/mcp?features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching%2Cfeedback%2Cnotebooks"` | Directory item had no install command. Source: supabase.com/docs/guides/ai-tools/mcp, Claude Code tab, default feature set. |

The two `cmd` fixes carry `"field": "cmd"` and `"item"` (the directory item's name) so they can be told apart from URL fixes.

Redirects left as they are:

- `https://modelcontextprotocol.io/docs/getting-started/intro` redirects to `/docs/2026-07-28/getting-started/intro`. Keep the unversioned URL: it always points at the latest spec version.
- `https://docs.npmjs.com/cli/commands/npm-ci` and `.../npm-outdated` only add a trailing slash.

## Things to know (not fixed here)

- **Laravel 13 is current.** `laravel.com/php/docs/upgrade` now covers upgrading to 13.0 from 12.x. Lesson m15-5 (content/m15.html) and its quiz use the 11 to 12 upgrade as the worked example, which is now one version behind. The links are still valid, so this is a content decision, not a broken link.
- **Sentry MCP.** `https://mcp.sentry.dev/mcp` (the URL in the current command) is still the documented base address. Sentry now recommends scoping it, e.g. `https://mcp.sentry.dev/mcp/{organizationSlug}/{projectSlug}`, and also offers a plugin (`claude plugin marketplace add getsentry/sentry-mcp`, then `claude plugin install sentry-mcp@sentry-mcp`). The existing command still works.
- **Every other existing `cmd` still matches its source**: Claude Code install script (setup docs), Anthropic skills marketplace, skill-creator, mattpocock-skills, Vercel agent skills, Laravel Boost, Supabase and Prisma skills, Neon skills, Superpowers, community marketplace, Playwright MCP, GitHub MCP (`add-json` form for Claude Code 2.1.1+), Context7 (`npx ctx7 setup`), DBHub, Prisma MCP, OpenSpec, Spec Kit, create-next-app, Playwright.
- **Neon MCP** still has no `cmd`: Neon's docs give no Claude Code command.
- **The 6-link cap per lesson.** `web/scripts/sync.mjs` merges `resources*.json`, removes repeated URLs and keeps the first 6 links per lesson. m15-5, m16-1, m16-3 and m16-5 are already full, so their new material went into the directory instead (Real-world playbooks, IDE desktop and web, Teams cost and rollout, Agent SDK). No lesson in `lessonAdd` goes over 6 when merged.
- **m16 lessons appear in both resources.json and resources-m16.json.** Because of the merge order (resources-m15, resources-m16, then resources), the m16 file wins and resources.json only fills the slots that are left.
- **Some links are in more than one place on purpose.** For example, Common workflows appears in Real-world playbooks and in lesson m4-1, and the VS Code and JetBrains pages appear in IDE, desktop and web and in lesson m16-1. No URL is repeated within one category or one lesson.
- **Plan limits.** Code Review, Claude Projects and some admin pages are for Team and Enterprise plans only. The notes say so where it matters. Agent teams are experimental and turned off by default.
- **Kinds.** Only kinds already used in the files appear. There is no `video` kind, so the recorded Code with Claude talks use `course`.
- **Engineering posts moved.** Anthropic's engineering posts are now under `anthropic.com/research/...`, and the claude.com blog posts redirect to `claude.com/resources/articles/...`. The proposed URLs are the final addresses.

## Directory additions

### Get started

- **Extend Claude Code** (docs): When to reach for CLAUDE.md, skills, subagents, hooks, MCP or plugins. <https://code.claude.com/docs/en/features-overview>
- **Glossary** (docs): Plain definitions of the agent loop, compaction, hooks, MCP and other terms. <https://code.claude.com/docs/en/glossary>
- **Error reference** (docs): Look up a runtime error message, what it means and how to fix it. <https://code.claude.com/docs/en/errors>
- **Example settings files** (docs): Ready settings.json files for a developer, a team and an organization. <https://code.claude.com/docs/en/settings-example>

### Skills you can install

- **frontend-design** (skill): Anthropic's skill for distinctive, production-grade UI that avoids generic AI styling. <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/frontend-design>
  - cmd: `/plugin install frontend-design@claude-plugins-official`
  - source: anthropics/claude-plugins-official README (`/plugin install {plugin-name}@claude-plugins-official`) + entry `frontend-design` in its .claude-plugin/marketplace.json
- **Next.js agent skills** (skill): Official Next.js skills; next-dev-loop checks each edit against the running dev server. <https://nextjs.org/docs/app/guides/ai-agents>
  - cmd: `npx skills add vercel/next.js --skill next-dev-loop`
  - source: nextjs.org/docs/app/guides/ai-agents (next-dev-loop section)
- **Cloudflare skills** (skill): Cloudflare's skills for Workers, Durable Objects, the Agents SDK and Wrangler. <https://github.com/cloudflare/skills>
  - cmd: `/plugin marketplace add cloudflare/skills ; /plugin install cloudflare@cloudflare`
  - source: github.com/cloudflare/skills README
- **Expo skills** (skill): Expo's official skills for building, upgrading and shipping React Native apps. <https://docs.expo.dev/skills/>
  - cmd: `/plugin install expo@claude-plugins-official`
  - source: docs.expo.dev/skills/ and github.com/expo/skills README
- **Stripe plugin** (skill): Stripe's official plugin with payments skills and the Stripe MCP server. <https://github.com/stripe/ai>
  - cmd: `claude plugin install stripe@claude-plugins-official`
  - source: github.com/stripe/ai README
- **Hugging Face skills** (skill): Hugging Face's skills for models, datasets, training and Spaces. <https://github.com/huggingface/skills>
  - cmd: `/plugin marketplace add huggingface/skills ; /plugin install hf-cli@huggingface-skills`
  - source: github.com/huggingface/skills README (Claude Code section)
- **skills.sh** (tool): Searchable directory of skills you can install with npx skills add. <https://www.skills.sh/>

### Plugins and marketplaces

- **claude-code-setup** (skill): Official plugin that reads your repo and suggests hooks, skills, MCP servers and subagents. <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/claude-code-setup>
  - cmd: `/plugin install claude-code-setup@claude-plugins-official`
  - source: claude-plugins-official README syntax + marketplace.json entry `claude-code-setup`
- **claude-security** (skill): Official plugin that scans your codebase for vulnerabilities and drafts patches you review. <https://code.claude.com/docs/en/claude-security>
  - cmd: `/plugin install claude-security@claude-plugins-official`
  - source: code.claude.com/docs/en/claude-security (exact line)
- **ralph-loop** (skill): Official plugin that re-runs one task with a Stop hook until it is done. <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/ralph-loop>
  - cmd: `/plugin install ralph-loop@claude-plugins-official`
  - source: code.claude.com/docs/en/plugins/anthropic-marketplaces (names `ralph-loop@claude-plugins-official`) + marketplace.json
- **mcp-server-dev** (skill): Official skills for designing and building your own MCP servers. <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/mcp-server-dev>
  - cmd: `/plugin install mcp-server-dev@claude-plugins-official`
  - source: claude-plugins-official README syntax + marketplace.json entry `mcp-server-dev`
- **Code intelligence plugins** (docs): Language server plugins so Claude sees type errors and jumps to symbols. <https://code.claude.com/docs/en/plugins/code-intelligence>
- **Plugin security and trust** (docs): What a plugin can do on your machine and how to vet one before installing. <https://code.claude.com/docs/en/plugins/security>
- **Publish a plugin** (docs): Ship a plugin through your own marketplace or Anthropic's directory. <https://code.claude.com/docs/en/plugins/publish>

### MCP servers

- **Chrome DevTools MCP** (mcp): Google's server for a live Chrome: console, network, performance traces. <https://github.com/ChromeDevTools/chrome-devtools-mcp>
  - cmd: `/plugin marketplace add ChromeDevTools/chrome-devtools-mcp ; /plugin install chrome-devtools-mcp@chrome-devtools-plugins`
  - source: github.com/ChromeDevTools/chrome-devtools-mcp README (plugin section, Claude Code bullet)
- **Figma MCP** (mcp): Figma's server for design files, components and tokens; the plugin adds skills. <https://github.com/figma/mcp-server-guide>
  - cmd: `claude plugin install figma@claude-plugins-official`
  - source: github.com/figma/mcp-server-guide README (recommended Claude Code setup; manual alternative is `claude mcp add --transport http figma https://mcp.figma.com/mcp`)
- **Linear MCP** (mcp): Linear's hosted server for issues and projects; sign in with /mcp. <https://linear.app/docs/mcp>
  - cmd: `claude mcp add --transport http linear-server https://mcp.linear.app/mcp`
  - source: linear.app/docs/mcp (Claude Code section)
- **Atlassian MCP** (mcp): Atlassian's hosted server for Jira and Confluence; sign in with /mcp. <https://github.com/atlassian/atlassian-mcp-server>
  - cmd: `claude mcp add --transport http atlassian https://mcp.atlassian.com/v2/mcp`
  - source: github.com/atlassian/atlassian-mcp-server README (client table)
- **Stripe MCP** (mcp): Stripe's hosted server for the Stripe API and docs. <https://docs.stripe.com/mcp>
  - cmd: `claude mcp add --transport http stripe https://mcp.stripe.com/`
  - source: docs.stripe.com/mcp.md (Claude Code block)
- **Vercel MCP** (mcp): Vercel's hosted server for projects, deployments and build logs. <https://vercel.com/docs/agent-resources/vercel-mcp>
  - cmd: `claude mcp add --transport http vercel https://mcp.vercel.com`
  - source: vercel.com/docs/agent-resources/vercel-mcp (Claude Code section)
- **Microsoft Learn MCP** (mcp): Official Microsoft docs and code samples for Azure, .NET and Windows. <https://github.com/MicrosoftDocs/mcp>
  - cmd: `/plugin install microsoft-docs@claude-plugins-official`
  - source: github.com/MicrosoftDocs/mcp README (Claude Code row)

### Parallel work

- **Agent teams** (docs): Experimental: a lead session coordinates teammates that message each other. <https://code.claude.com/docs/en/agent-teams>
- **Projects** (docs): Hand Claude a stream of related tasks to run as parallel cloud sessions. <https://code.claude.com/docs/en/claude-projects>
- **Cross-session messaging** (docs): Let one session list and message your other sessions. <https://code.claude.com/docs/en/cross-session-messaging>

### CI and GitHub

- **Claude Ship** (docs): Overview of the pull request agents: Code Review, PR Steward and Claude Approvals. <https://code.claude.com/docs/en/claude-ship>
- **Code Review** (docs): Managed review that comments inline on every pull request; Team and Enterprise. <https://code.claude.com/docs/en/code-review>
- **/ship and /steward** (docs): Open a pull request, get it reviewed, and have Claude fix feedback and failing checks. <https://code.claude.com/docs/en/ship-command>
- **PR Steward** (docs): Pushes fixes for failing checks, merge conflicts and review comments. <https://code.claude.com/docs/en/pr-steward>
- **Ultrareview** (docs): Deep multi-agent review in the cloud with /code-review ultra. <https://code.claude.com/docs/en/ultrareview>
- **Scheduled tasks** (docs): Run Claude in the cloud on a schedule, an API call or a GitHub event. <https://code.claude.com/docs/en/routines>

### Capstone stack

- **Next.js for AI agents** (docs): Version-matched docs, agent rules and skills built into Next.js 16. <https://nextjs.org/docs/app/guides/ai-agents>
- **Next.js MCP server** (mcp): Give Claude the dev server's errors, routes and logs. <https://nextjs.org/docs/app/guides/mcp>
  - cmd: `npx add-mcp next-devtools-mcp@latest`
  - source: nextjs.org/docs/app/guides/mcp (installs for every agent client found, Claude Code included)

### Learn more

- **Introduction to subagents** (course): Anthropic's course on delegating work to subagents in Claude Code. <https://anthropic.skilljar.com/introduction-to-subagents>
- **MCP: Advanced topics** (course): Anthropic's follow-up course on sampling, notifications and transports. <https://anthropic.skilljar.com/model-context-protocol-advanced-topics>
- **Deploying Claude Enterprise** (course): Anthropic's course on access, governance, spend and visibility for a rollout. <https://anthropic.skilljar.com/deploying-claude-enterprise-with-confidence>
- **Code with Claude 2026** (course): Recorded talks from Anthropic's developer conference in San Francisco and London. <https://claude.com/code-with-claude>
- **What's new in Claude Code** (course): A 20-minute Code with Claude talk on what shipped and how to start. <https://claude.com/code-with-claude/session/ldn-whats-new-in-claude-code>
- **Effective context engineering** (docs): Anthropic's post on curating what goes into an agent's context. <https://www.anthropic.com/research/effective-context-engineering-for-ai-agents>
- **Writing effective tools for agents** (docs): Anthropic's post on designing and testing tools and MCP servers. <https://www.anthropic.com/research/writing-tools-for-agents>
- **Building agents with the Agent SDK** (docs): Anthropic's post on the gather, act, verify loop behind the SDK. <https://claude.com/resources/articles/building-agents-with-the-claude-agent-sdk>
- **How Anthropic teams use Claude Code** (docs): How Anthropic's own teams use Claude Code day to day. <https://claude.com/resources/articles/how-anthropic-teams-use-claude-code>

### IDE, desktop and web

- **VS Code extension** (install): The official extension for VS Code and forks such as Cursor. <https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code>
- **Use the VS Code extension** (docs): Add files, review and undo edits, and manage sessions in the editor. <https://code.claude.com/docs/en/vs-code-guide>
- **JetBrains plugin** (install): Runs the claude CLI inside IntelliJ, PyCharm and other JetBrains IDEs. <https://plugins.jetbrains.com/plugin/27310-claude-code-beta->
- **Desktop app** (install): Download the desktop app's Code tab for macOS, Windows and Linux (beta). <https://code.claude.com/docs/en/desktop-quickstart>
- **Cloud quickstart** (docs): Connect a GitHub repo, send a task from the browser and review the PR. <https://code.claude.com/docs/en/web-quickstart>
- **Remote Control** (docs): Continue a local session from your phone or any browser. <https://code.claude.com/docs/en/remote-control>
- **Claude Code on mobile** (docs): Start, watch and steer tasks from the Claude app on iOS and Android. <https://code.claude.com/docs/en/mobile>
- **Claude in Chrome** (docs): Let Claude test your web app and read console logs in your browser. <https://code.claude.com/docs/en/chrome>

### Real-world playbooks

- **Common workflows** (docs): Official recipes for exploring code, fixing bugs, refactoring and writing tests. <https://code.claude.com/docs/en/common-workflows>
- **Monorepos and large codebases** (docs): Nested CLAUDE.md files, sparse worktrees and per-package skills. <https://code.claude.com/docs/en/large-codebases>
- **Dynamic workflows** (docs): Scripted runs of many subagents for audits and large migrations. <https://code.claude.com/docs/en/workflows>
- **/goal** (docs): Set a finish condition and Claude keeps working until it is met. <https://code.claude.com/docs/en/goal>
- **feature-dev** (skill): Official plugin: explore, design and review a feature with dedicated agents. <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/feature-dev>
  - cmd: `/plugin install feature-dev@claude-plugins-official`
  - source: claude-plugins-official README syntax + marketplace.json entry `feature-dev`
- **code-modernization** (skill): Official plugin for legacy code: assess, plan, then upgrade or rewrite with proof. <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-modernization>
  - cmd: `/plugin install code-modernization@claude-plugins-official`
  - source: claude-plugins-official README syntax + marketplace.json entry `code-modernization`
- **code-simplifier** (skill): Official agent that tidies recently changed code without changing behavior. <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-simplifier>
  - cmd: `/plugin install code-simplifier@claude-plugins-official`
  - source: claude-plugins-official README syntax + marketplace.json entry `code-simplifier`

### Teams, cost and rollout

- **Manage costs** (docs): /usage, spend controls and habits that keep token use down. <https://code.claude.com/docs/en/costs>
- **Usage analytics** (docs): Team, Enterprise and Console dashboards for adoption and spend. <https://code.claude.com/docs/en/analytics>
- **Monitoring with OpenTelemetry** (docs): Export usage and cost metrics to your own observability stack. <https://code.claude.com/docs/en/monitoring-usage>
- **Set up for your organization** (docs): Admin decision map: provider, settings delivery, policy and rollout. <https://code.claude.com/docs/en/admin-setup>
- **Managed settings** (docs): Enforce settings on every machine through MDM, files or the admin console. <https://code.claude.com/docs/en/managed-settings>
- **Control MCP access** (docs): Allowlist, denylist or provide MCP servers for everyone. <https://code.claude.com/docs/en/managed-mcp>
- **session-report** (skill): Official plugin: an HTML report of tokens, cache hits and costly prompts. <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/session-report>
  - cmd: `/plugin install session-report@claude-plugins-official`
  - source: claude-plugins-official README syntax + marketplace.json entry `session-report`
- **champion-kit** (skill): Official plugin for running hackathons, office hours and adoption reports. <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/champion-kit>
  - cmd: `/plugin install champion-kit@claude-plugins-official`
  - source: claude-plugins-official README syntax + marketplace.json entry `champion-kit`

### Agent SDK

- **Agent SDK for TypeScript** (install): The @anthropic-ai/claude-agent-sdk package: source, changelog and issues. <https://github.com/anthropics/claude-agent-sdk-typescript>
  - cmd: `npm install @anthropic-ai/claude-agent-sdk`
  - source: github.com/anthropics/claude-agent-sdk-typescript README; same line in code.claude.com/docs/en/agent-sdk/quickstart
- **Agent SDK for Python** (install): The claude-agent-sdk package: source, changelog and issues. <https://github.com/anthropics/claude-agent-sdk-python>
  - cmd: `pip install claude-agent-sdk`
  - source: github.com/anthropics/claude-agent-sdk-python README
- **Agent SDK quickstart** (docs): Install, set a key and build a small bug-fixing agent. <https://code.claude.com/docs/en/agent-sdk/quickstart>
- **How the agent loop works** (docs): Messages, tool calls and context inside an SDK agent. <https://code.claude.com/docs/en/agent-sdk/agent-loop>
- **Custom tools** (docs): Expose your own functions to the agent through an in-process MCP server. <https://code.claude.com/docs/en/agent-sdk/custom-tools>
- **Hosting the Agent SDK** (docs): Run agents in production: containers, sessions and scaling. <https://code.claude.com/docs/en/agent-sdk/hosting>
- **Securely deploying agents** (docs): Isolation, credentials and network controls for deployed agents. <https://code.claude.com/docs/en/agent-sdk/secure-deployment>
- **agent-sdk-dev** (skill): Official plugin that scaffolds and checks Agent SDK projects. <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/agent-sdk-dev>
  - cmd: `/plugin install agent-sdk-dev@claude-plugins-official`
  - source: claude-plugins-official README syntax + marketplace.json entry `agent-sdk-dev`

## Lesson additions

- **m1-1**: Building effective agents (docs) <https://www.anthropic.com/research/building-effective-agents>; Glossary (docs) <https://code.claude.com/docs/en/glossary>
- **m1-2**: How Claude Code works (docs) <https://code.claude.com/docs/en/how-claude-code-works>
- **m1-3**: How Claude Code is used in practice (docs) <https://www.anthropic.com/research/claude-code-expertise>
- **m2-4**: How we built auto mode (docs) <https://www.anthropic.com/research/claude-code-auto-mode>
- **m2-6**: Advisor tool (docs) <https://code.claude.com/docs/en/advisor>
- **m3-2**: Effective context engineering (docs) <https://www.anthropic.com/research/effective-context-engineering-for-ai-agents>
- **m3-3**: Prompt caching (docs) <https://code.claude.com/docs/en/prompt-caching>
- **m4-1**: Common workflows (docs) <https://code.claude.com/docs/en/common-workflows>
- **m4-2**: Best practices (docs) <https://code.claude.com/docs/en/best-practices>
- **m4-4**: /goal (docs) <https://code.claude.com/docs/en/goal>
- **m4-5**: Ultrareview (docs) <https://code.claude.com/docs/en/ultrareview>
- **m5-1**: Large codebases (docs) <https://code.claude.com/docs/en/large-codebases>
- **m6-2**: Example settings files (docs) <https://code.claude.com/docs/en/settings-example>
- **m6-3**: Choose a sandbox environment (docs) <https://code.claude.com/docs/en/sandbox-environments>; Making Claude Code safer with sandboxing (docs) <https://www.anthropic.com/research/claude-code-sandboxing>
- **m7-2**: Extend Claude Code (docs) <https://code.claude.com/docs/en/features-overview>; Introduction to subagents (course) <https://anthropic.skilljar.com/introduction-to-subagents>
- **m8-4**: frontend-design plugin (skill) <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/frontend-design>
- **m9-3**: ralph-loop plugin (skill) <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/ralph-loop>
- **m10-2**: Chrome DevTools MCP (mcp) <https://github.com/ChromeDevTools/chrome-devtools-mcp>
- **m10-4**: Plugin security and trust (docs) <https://code.claude.com/docs/en/plugins/security>; Publish a plugin (docs) <https://code.claude.com/docs/en/plugins/publish>
- **m12-1**: Scheduled tasks (docs) <https://code.claude.com/docs/en/routines>; Stop babysitting your agents (course) <https://claude.com/code-with-claude/session/ldn-stop-babysitting-your-agents>
- **m12-3**: Code Review (docs) <https://code.claude.com/docs/en/code-review>; /ship and /steward (docs) <https://code.claude.com/docs/en/ship-command>
- **m13-1**: Run agents in parallel (docs) <https://code.claude.com/docs/en/agents>
- **m13-3**: Agent teams (docs) <https://code.claude.com/docs/en/agent-teams>
- **m14-2**: Next.js for AI agents (docs) <https://nextjs.org/docs/app/guides/ai-agents>; claude-code-setup plugin (skill) <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/claude-code-setup>
- **m15-1**: Large codebases (docs) <https://code.claude.com/docs/en/large-codebases>; Code intelligence plugins (docs) <https://code.claude.com/docs/en/plugins/code-intelligence>
- **m15-2**: Sentry MCP (mcp) <https://mcp.sentry.dev/>
- **m15-3**: /goal (docs) <https://code.claude.com/docs/en/goal>
- **m15-4**: Dynamic workflows (docs) <https://code.claude.com/docs/en/workflows>
- **m15-6**: /ship and /steward (docs) <https://code.claude.com/docs/en/ship-command>
- **m16-2**: session-report plugin (skill) <https://github.com/anthropics/claude-plugins-official/tree/main/plugins/session-report>
- **m16-4**: Error reference (docs) <https://code.claude.com/docs/en/errors>

## Deep-dive docs additions

- **m1**: How Claude Code works <https://code.claude.com/docs/en/how-claude-code-works>; Glossary <https://code.claude.com/docs/en/glossary>
- **m3**: Commands <https://code.claude.com/docs/en/commands>; How Claude Code uses prompt caching <https://code.claude.com/docs/en/prompt-caching>
- **m5**: Explore the .claude directory <https://code.claude.com/docs/en/claude-directory>; Set up Claude Code in a monorepo or large codebase <https://code.claude.com/docs/en/large-codebases>
- **m7**: Extend Claude Code <https://code.claude.com/docs/en/features-overview>; Orchestrate subagents at scale with dynamic workflows <https://code.claude.com/docs/en/workflows>
- **m8**: Skill authoring best practices <https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices>; Anthropic's plugin marketplaces <https://code.claude.com/docs/en/plugins/anthropic-marketplaces>
- **m9**: Settings files and precedence <https://code.claude.com/docs/en/settings>; Debug your configuration <https://code.claude.com/docs/en/debug-your-config>
- **m11**: OpenSpec docs <https://openspec.dev/docs/installation>; Spec Kit docs <https://github.github.io/spec-kit/>
- **m12**: CLI reference <https://code.claude.com/docs/en/cli-reference>; Automate work with scheduled tasks <https://code.claude.com/docs/en/routines>
- **m13**: Run agents in parallel <https://code.claude.com/docs/en/agents>; Orchestrate teams of Claude Code sessions <https://code.claude.com/docs/en/agent-teams>
- **m14**: How Next.js supports AI coding agents <https://nextjs.org/docs/app/guides/ai-agents>; Review with /code-review <https://code.claude.com/docs/en/code-review-local>

## Curl results: existing links

| Status | URL | Final URL if different |
|---|---|---|
| 200 | https://agentskills.io/specification |  |
| 200 | https://anthropic.skilljar.com/claude-code-101 |  |
| 200 | https://anthropic.skilljar.com/claude-code-in-action |  |
| 200 | https://anthropic.skilljar.com/introduction-to-agent-skills |  |
| 200 | https://anthropic.skilljar.com/introduction-to-model-context-protocol |  |
| 200 | https://claude.com/marketplace/plugins |  |
| 200 | https://claude.com/pricing |  |
| 200 | https://cli.github.com/ |  |
| 200 | https://cli.github.com/manual/gh_issue_view |  |
| 200 | https://cli.github.com/manual/gh_pr_create |  |
| 200 | https://cli.github.com/manual/gh_pr_merge |  |
| 200 | https://code.claude.com/docs/en/admin-setup |  |
| 200 | https://code.claude.com/docs/en/agent-sdk/overview |  |
| 200 | https://code.claude.com/docs/en/agent-sdk/quickstart |  |
| 200 | https://code.claude.com/docs/en/agent-view |  |
| 200 | https://code.claude.com/docs/en/agents |  |
| 200 | https://code.claude.com/docs/en/analytics |  |
| 200 | https://code.claude.com/docs/en/authentication |  |
| 200 | https://code.claude.com/docs/en/best-practices |  |
| 200 | https://code.claude.com/docs/en/champion-kit | https://claude.dev/champion-kit/ |
| 200 | https://code.claude.com/docs/en/changelog |  |
| 200 | https://code.claude.com/docs/en/checkpointing |  |
| 200 | https://code.claude.com/docs/en/claude-code-on-the-web |  |
| 200 | https://code.claude.com/docs/en/claude-directory |  |
| 200 | https://code.claude.com/docs/en/cli-reference |  |
| 200 | https://code.claude.com/docs/en/code-review-local |  |
| 200 | https://code.claude.com/docs/en/commands |  |
| 200 | https://code.claude.com/docs/en/common-workflows |  |
| 200 | https://code.claude.com/docs/en/context-window |  |
| 200 | https://code.claude.com/docs/en/costs |  |
| 200 | https://code.claude.com/docs/en/debug-your-config |  |
| 200 | https://code.claude.com/docs/en/desktop-linux |  |
| 200 | https://code.claude.com/docs/en/desktop-quickstart |  |
| 200 | https://code.claude.com/docs/en/devcontainer |  |
| 200 | https://code.claude.com/docs/en/fast-mode |  |
| 200 | https://code.claude.com/docs/en/github-actions |  |
| 200 | https://code.claude.com/docs/en/gitlab-ci-cd |  |
| 200 | https://code.claude.com/docs/en/headless |  |
| 200 | https://code.claude.com/docs/en/hooks |  |
| 200 | https://code.claude.com/docs/en/hooks-guide |  |
| 200 | https://code.claude.com/docs/en/how-claude-code-works |  |
| 200 | https://code.claude.com/docs/en/interactive-mode |  |
| 200 | https://code.claude.com/docs/en/jetbrains |  |
| 200 | https://code.claude.com/docs/en/keybindings |  |
| 200 | https://code.claude.com/docs/en/managed-settings |  |
| 200 | https://code.claude.com/docs/en/mcp |  |
| 200 | https://code.claude.com/docs/en/mcp-quickstart |  |
| 200 | https://code.claude.com/docs/en/memory |  |
| 200 | https://code.claude.com/docs/en/model-config |  |
| 200 | https://code.claude.com/docs/en/monitoring-usage |  |
| 200 | https://code.claude.com/docs/en/overview |  |
| 200 | https://code.claude.com/docs/en/permission-modes |  |
| 200 | https://code.claude.com/docs/en/permissions |  |
| 200 | https://code.claude.com/docs/en/platforms |  |
| 200 | https://code.claude.com/docs/en/plugins/anthropic-marketplaces |  |
| 200 | https://code.claude.com/docs/en/plugins/create |  |
| 200 | https://code.claude.com/docs/en/plugins/install |  |
| 200 | https://code.claude.com/docs/en/plugins/org |  |
| 200 | https://code.claude.com/docs/en/plugins/overview |  |
| 200 | https://code.claude.com/docs/en/prompt-caching |  |
| 200 | https://code.claude.com/docs/en/prompt-library |  |
| 200 | https://code.claude.com/docs/en/quickstart |  |
| 200 | https://code.claude.com/docs/en/sandbox-setup |  |
| 200 | https://code.claude.com/docs/en/sandboxing |  |
| 200 | https://code.claude.com/docs/en/security |  |
| 200 | https://code.claude.com/docs/en/server-managed-settings |  |
| 200 | https://code.claude.com/docs/en/sessions |  |
| 200 | https://code.claude.com/docs/en/settings |  |
| 200 | https://code.claude.com/docs/en/settings-reference |  |
| 200 | https://code.claude.com/docs/en/setup |  |
| 200 | https://code.claude.com/docs/en/skills |  |
| 200 | https://code.claude.com/docs/en/sub-agents |  |
| 200 | https://code.claude.com/docs/en/terminal-config |  |
| 200 | https://code.claude.com/docs/en/tools-reference |  |
| 200 | https://code.claude.com/docs/en/troubleshoot-install |  |
| 200 | https://code.claude.com/docs/en/troubleshooting |  |
| 200 | https://code.claude.com/docs/en/vs-code |  |
| 200 | https://code.claude.com/docs/en/worktrees |  |
| 200 | https://developers.notion.com/guides/mcp/overview |  |
| 200 | https://docs.astral.sh/uv/concepts/projects/sync/ |  |
| 200 | https://docs.astral.sh/uv/getting-started/installation/ |  |
| 200 | https://docs.github.com/en/actions |  |
| 200 | https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue |  |
| 200 | https://docs.github.com/en/repositories/releasing-projects-on-github/automatically-generated-release-notes |  |
| 200 | https://docs.npmjs.com/cli/commands/npm-ci | https://docs.npmjs.com/cli/commands/npm-ci/ |
| 200 | https://docs.npmjs.com/cli/commands/npm-outdated | https://docs.npmjs.com/cli/commands/npm-outdated/ |
| 200 | https://formulae.brew.sh/formula/openspec |  |
| 200 | https://getcomposer.org/doc/03-cli.md |  |
| 200 | https://getrector.com/ |  |
| 200 | https://git-scm.com/docs/git-bisect |  |
| 200 | https://git-scm.com/docs/git-diff |  |
| 200 | https://git-scm.com/docs/git-rebase |  |
| 200 | https://git-scm.com/docs/git-worktree |  |
| 200 | https://git-scm.com/install/ |  |
| 200 | https://github.com/Fission-AI/OpenSpec |  |
| 200 | https://github.com/anthropics/claude-agent-sdk-demos |  |
| 200 | https://github.com/anthropics/claude-agent-sdk-python |  |
| 200 | https://github.com/anthropics/claude-agent-sdk-typescript |  |
| 200 | https://github.com/anthropics/claude-code |  |
| 200 | https://github.com/anthropics/claude-code-action |  |
| 200 | https://github.com/anthropics/claude-code-action/blob/main/docs/solutions.md |  |
| 200 | https://github.com/anthropics/claude-plugins-community |  |
| 200 | https://github.com/anthropics/claude-plugins-official |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/agent-sdk-dev |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/claude-md-management |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-review |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/commit-commands |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/hookify |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/plugin-dev |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/pr-review-toolkit |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/security-guidance |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/skill-creator |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/typescript-lsp |  |
| 200 | https://github.com/anthropics/skills |  |
| 200 | https://github.com/anthropics/skills/tree/main/template |  |
| 200 | https://github.com/apps/claude |  |
| 200 | https://github.com/bytebase/dbhub |  |
| 200 | https://github.com/github/github-mcp-server |  |
| 200 | https://github.com/github/spec-kit |  |
| 200 | https://github.com/mattpocock/skills |  |
| 200 | https://github.com/mattpocock/skills/tree/main/skills/productivity/grill-me |  |
| 200 | https://github.com/meta/jscodeshift |  |
| 200 | https://github.com/microsoft/playwright-mcp |  |
| 200 | https://github.com/modelcontextprotocol/servers |  |
| 200 | https://github.com/neondatabase/agent-skills |  |
| 200 | https://github.com/obra/superpowers |  |
| 200 | https://github.com/prisma/skills |  |
| 200 | https://github.com/supabase/agent-skills |  |
| 200 | https://github.com/tmux/tmux/wiki |  |
| 200 | https://github.com/tmux/tmux/wiki/Getting-Started |  |
| 200 | https://github.com/upstash/context7 |  |
| 200 | https://github.com/vercel-labs/agent-skills |  |
| 200 | https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices |  |
| 200 | https://github.com/vercel-labs/skills |  |
| 200 | https://github.github.io/spec-kit/integrations/claude.html |  |
| 200 | https://infection.github.io/ |  |
| 200 | https://jqlang.org/download/ |  |
| 200 | https://keepachangelog.com/en/1.1.0/ |  |
| 200 | https://kiro.dev/docs/specs/ |  |
| 200 | https://laravel.com/docs/12.x/testing | https://laravel.com/php/docs/12.x/testing |
| 200 | https://laravel.com/docs/12.x/upgrade | https://laravel.com/php/docs/12.x/upgrade |
| 200 | https://laravel.com/php/docs/boost |  |
| 200 | https://laravel.com/php/docs/pint |  |
| 200 | https://man.archlinux.org/man/notify-send.1 |  |
| 200 | https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code |  |
| 200 | https://mcp.sentry.dev/ |  |
| 200 | https://modelcontextprotocol.io/docs/getting-started/intro | https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro |
| 200 | https://neon.com/docs/ai/neon-mcp-server |  |
| 200 | https://nextjs.org/docs |  |
| 200 | https://nextjs.org/docs/app/api-reference/cli/create-next-app |  |
| 200 | https://nextjs.org/docs/app/guides/forms |  |
| 200 | https://nextjs.org/docs/app/guides/upgrading |  |
| 200 | https://nodejs.org/en/download |  |
| 200 | https://openspec.dev/docs/installation |  |
| 200 | https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices |  |
| 200 | https://playwright.dev/docs/getting-started-mcp |  |
| 200 | https://playwright.dev/docs/intro |  |
| 200 | https://playwright.dev/docs/test-configuration |  |
| 200 | https://plugins.jetbrains.com/plugin/27310-claude-code-beta- |  |
| 200 | https://prettier.io/docs/install |  |
| 200 | https://pytest-cov.readthedocs.io/en/latest/ |  |
| 200 | https://registry.modelcontextprotocol.io/ |  |
| 200 | https://stryker-mutator.io/ |  |
| 200 | https://supabase.com/docs/guides/ai-tools/mcp |  |
| 200 | https://ts-morph.com/ |  |
| 200 | https://vitest.dev/guide/ |  |
| 200 | https://vitest.dev/guide/coverage |  |
| 200 | https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills |  |
| 200 | https://www.conductor.build/docs/installation |  |
| 200 | https://www.conventionalcommits.org/en/v1.0.0/ |  |
| 200 | https://www.prisma.io/docs/ai/tools/mcp-server |  |
| 200 | https://www.prisma.io/docs/cli/v7/migrate/deploy |  |
| 200 | https://www.prisma.io/docs/v7/prisma-orm/quickstart/sqlite |  |
| 200 | https://www.sqlite.org/cli.html |  |

## Curl results: proposed links

| Status | URL | Final URL if different |
|---|---|---|
| 200 | https://anthropic.skilljar.com/deploying-claude-enterprise-with-confidence |  |
| 200 | https://anthropic.skilljar.com/introduction-to-subagents |  |
| 200 | https://anthropic.skilljar.com/model-context-protocol-advanced-topics |  |
| 200 | https://claude.com/code-with-claude |  |
| 200 | https://claude.com/code-with-claude/session/ldn-stop-babysitting-your-agents |  |
| 200 | https://claude.com/code-with-claude/session/ldn-whats-new-in-claude-code |  |
| 200 | https://claude.com/resources/articles/building-agents-with-the-claude-agent-sdk |  |
| 200 | https://claude.com/resources/articles/how-anthropic-teams-use-claude-code |  |
| 200 | https://claude.dev/champion-kit/ |  |
| 200 | https://code.claude.com/docs/en/admin-setup |  |
| 200 | https://code.claude.com/docs/en/advisor |  |
| 200 | https://code.claude.com/docs/en/agent-sdk/agent-loop |  |
| 200 | https://code.claude.com/docs/en/agent-sdk/custom-tools |  |
| 200 | https://code.claude.com/docs/en/agent-sdk/hosting |  |
| 200 | https://code.claude.com/docs/en/agent-sdk/quickstart |  |
| 200 | https://code.claude.com/docs/en/agent-sdk/secure-deployment |  |
| 200 | https://code.claude.com/docs/en/agent-teams |  |
| 200 | https://code.claude.com/docs/en/agents |  |
| 200 | https://code.claude.com/docs/en/analytics |  |
| 200 | https://code.claude.com/docs/en/best-practices |  |
| 200 | https://code.claude.com/docs/en/chrome |  |
| 200 | https://code.claude.com/docs/en/claude-directory |  |
| 200 | https://code.claude.com/docs/en/claude-projects |  |
| 200 | https://code.claude.com/docs/en/claude-security |  |
| 200 | https://code.claude.com/docs/en/claude-ship |  |
| 200 | https://code.claude.com/docs/en/cli-reference |  |
| 200 | https://code.claude.com/docs/en/code-review |  |
| 200 | https://code.claude.com/docs/en/code-review-local |  |
| 200 | https://code.claude.com/docs/en/commands |  |
| 200 | https://code.claude.com/docs/en/common-workflows |  |
| 200 | https://code.claude.com/docs/en/costs |  |
| 200 | https://code.claude.com/docs/en/cross-session-messaging |  |
| 200 | https://code.claude.com/docs/en/debug-your-config |  |
| 200 | https://code.claude.com/docs/en/desktop-quickstart |  |
| 200 | https://code.claude.com/docs/en/errors |  |
| 200 | https://code.claude.com/docs/en/features-overview |  |
| 200 | https://code.claude.com/docs/en/glossary |  |
| 200 | https://code.claude.com/docs/en/goal |  |
| 200 | https://code.claude.com/docs/en/how-claude-code-works |  |
| 200 | https://code.claude.com/docs/en/large-codebases |  |
| 200 | https://code.claude.com/docs/en/managed-mcp |  |
| 200 | https://code.claude.com/docs/en/managed-settings |  |
| 200 | https://code.claude.com/docs/en/mobile |  |
| 200 | https://code.claude.com/docs/en/monitoring-usage |  |
| 200 | https://code.claude.com/docs/en/plugins/anthropic-marketplaces |  |
| 200 | https://code.claude.com/docs/en/plugins/code-intelligence |  |
| 200 | https://code.claude.com/docs/en/plugins/publish |  |
| 200 | https://code.claude.com/docs/en/plugins/security |  |
| 200 | https://code.claude.com/docs/en/pr-steward |  |
| 200 | https://code.claude.com/docs/en/prompt-caching |  |
| 200 | https://code.claude.com/docs/en/remote-control |  |
| 200 | https://code.claude.com/docs/en/routines |  |
| 200 | https://code.claude.com/docs/en/sandbox-environments |  |
| 200 | https://code.claude.com/docs/en/settings |  |
| 200 | https://code.claude.com/docs/en/settings-example |  |
| 200 | https://code.claude.com/docs/en/ship-command |  |
| 200 | https://code.claude.com/docs/en/ultrareview |  |
| 200 | https://code.claude.com/docs/en/vs-code-guide |  |
| 200 | https://code.claude.com/docs/en/web-quickstart |  |
| 200 | https://code.claude.com/docs/en/workflows |  |
| 200 | https://docs.expo.dev/skills/ |  |
| 200 | https://docs.stripe.com/mcp |  |
| 200 | https://github.com/ChromeDevTools/chrome-devtools-mcp |  |
| 200 | https://github.com/MicrosoftDocs/mcp |  |
| 200 | https://github.com/anthropics/claude-agent-sdk-python |  |
| 200 | https://github.com/anthropics/claude-agent-sdk-typescript |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/agent-sdk-dev |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/champion-kit |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/claude-code-setup |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-modernization |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-simplifier |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/feature-dev |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/frontend-design |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/mcp-server-dev |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/ralph-loop |  |
| 200 | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/session-report |  |
| 200 | https://github.com/atlassian/atlassian-mcp-server |  |
| 200 | https://github.com/cloudflare/skills |  |
| 200 | https://github.com/figma/mcp-server-guide |  |
| 200 | https://github.com/huggingface/skills |  |
| 200 | https://github.com/stripe/ai |  |
| 200 | https://github.github.io/spec-kit/ |  |
| 200 | https://laravel.com/php/docs/12.x/upgrade |  |
| 200 | https://laravel.com/php/docs/testing |  |
| 200 | https://linear.app/docs/mcp |  |
| 200 | https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code |  |
| 200 | https://mcp.sentry.dev/ |  |
| 200 | https://nextjs.org/docs/app/guides/ai-agents |  |
| 200 | https://nextjs.org/docs/app/guides/mcp |  |
| 200 | https://openspec.dev/docs/installation |  |
| 200 | https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices |  |
| 200 | https://plugins.jetbrains.com/plugin/27310-claude-code-beta- |  |
| 200 | https://vercel.com/docs/agent-resources/vercel-mcp |  |
| 200 | https://www.anthropic.com/research/building-effective-agents |  |
| 200 | https://www.anthropic.com/research/claude-code-auto-mode |  |
| 200 | https://www.anthropic.com/research/claude-code-expertise |  |
| 200 | https://www.anthropic.com/research/claude-code-sandboxing |  |
| 200 | https://www.anthropic.com/research/effective-context-engineering-for-ai-agents |  |
| 200 | https://www.anthropic.com/research/writing-tools-for-agents |  |
| 200 | https://www.skills.sh/ |  |
