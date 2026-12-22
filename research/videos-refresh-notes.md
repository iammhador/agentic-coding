# Video library refresh, December 2026

Companion notes for `research/videos-refresh.json`. That file uses the same shape as `window.VIDEOS` (keys m1 to m16, then `courses`), so it can replace the object in `videos.js` as is. New entries carry `"added": "2026-12"`.

## How everything was checked

- I checked every YouTube entry, old and new, with YouTube oEmbed. `title` and `by` are copied exactly from oEmbed's `title` and `author_name`.
- `year` comes from `uploadDate`/`publishDate` on the watch page. `length` comes from `lengthSeconds`, rounded to the nearest minute.
- All 52 existing YouTube videos are still live. None were dropped as dead links, and all their titles, channels and years still match.
- **Format change:** videos of 60 minutes or more now use the "1 h 16 min" style, so five existing entries change format only. They are Kent Beck (m4, was "76 min"), ExamPro Rules/Memory (m5, "70 min"), ExamPro Permissions (m6, "84 min"), Kiro SDD (m11, "64 min") and Matt Pocock workshop (m14, "96 min").
- I wrote each new `why` from the video's own description and chapter list. I did not watch the videos in full.
- These course URLs returned HTTP 200 on 2026-12-22: Claude Code 101, Claude Code in Action, DeepLearning.AI Claude Code, Introduction to subagents, Introduction to agent skills and Agent Skills with Anthropic.

## Per module

### m1 Foundations (4 → 6)
- Kept all 4.
- Added "Reflecting on a year of Claude Code" (Claude, 2026). Boris Cherny and Cat Wu cover verification, auto mode, routines and context minimalism.
- Added "Boris Cherny: We Cut 80% of Claude Code's Prompt" (Y Combinator, Startup School 2026).

### m2 Claude Code basics (4 → 6)
- Kept all 4.
- Added Traversy Media, "Claude Code Crash Course For Developers" (2026, 1 h 3 min).
- Added Luke Barousse, "Claude Code for Beginners: Full Tutorial" (Dec 2026). It is built around a data-analysis project, but the chapters cover the core features in order.
- Not added: "Using Claude Opus 5.5 as your daily driver" (Claude). Model-specific videos go out of date fast, and Opus/Sonnet 5.6 was announced on 2026-12-22.

### m3 Context management (4 → 6)
- Kept all 4.
- Added David Mahler, "Claude Code: Context, Memory & Compaction Explained" (2026).
- Added IBM Technology, "Context Engineering for AI Agents: 4 Failure Modes to Avoid" (Oct 2026).

### m4 The core workflow (4 → 6)
- Kept all 4.
- Added "Stop babysitting your agents" (Claude, Code with Claude 2026). Its official description is only one line, so its `why` stays general.
- Added "How the Claude Code team uses Claude Code" (Claude, Sep 2026).

### m5 CLAUDE.md and memory (3 → 6)
- Kept all 3.
- Added camelCase, "Stop Writing Bad CLAUDE.md Files" (Feb 2026). It contains a paid G2i segment, which the `why` mentions.
- Added Josh's DevBox, "Claude Code CLAUDE.md and Memory Explained" (Nov 2026).
- Added Adam Hennings, "Auto memory and MEMORY.md in Claude Code" (Feb 2026).

### m6 Settings, permissions and safety (4 → 6)
- Kept all 4.
- Added Leon van Zyl, "Docker Sandboxes Fixed the Scariest Thing About Claude Code" (2026). It is sponsored by Docker, which the `why` mentions.
- Added AI Engineer, "You Can't Tell What an Agent Skill Will Do by Reading It" (Nov 2026). It covers supply-chain risk from third-party skills and hooks.
- Not added: the VS Code channel's dev-container video. It is generic to coding agents and doesn't specifically show Claude Code.

### m7 Subagents (3 videos + 1 course → 5 videos)
- **Moved:** the Anthropic Academy "Introduction to subagents" course link went from m7 to `courses`. It isn't a video, and m7 now has enough real videos.
- Kept the other 3.
- Added "Tool, skill, or subagent? Decomposing an agent that outgrew its prompt" (Claude, 2026). The demo runs on Claude Managed Agents, but its decision framework matches lesson m7-2.
- Added AI Engineer, "Your Sub-Agents Are a Distributed System. Treat Them Like One." (Nov 2026).
- I stopped at 5 because no sixth video was strong enough. Most "subagents" tutorials are clickbait ("better than 99%") or early-2026 "agent teams" demos that may describe changed behavior. A Nov 2026 Anthropic article argues against overusing subagents, so I left out videos that pitch them for everything.

### m8 Skills (3 → 6)
- **Removed:** "Claude Agent Skills Explained" (Anthropic, 2025). The official "What are skills?" (Claude, Feb 2026) replaces it.
- Kept the other 2.
- Added "What are skills?" and "Troubleshooting skills" (both Claude, 2026).
- Added AI Engineer, "Your SKILL.md Is 70% Stuff the Model Already Knows" (Nov 2026).
- Added AI Engineer, "Don't Ship Skills Without Evals" (Jul 2026).

### m9 Hooks (3 → 6)
- Kept all 3.
- Added Agentic Lab, "Claude Code Hooks, Explained Simply." (Aug 2026).
- Added TechWhistle, "5 Claude Code Hooks That Save Me Hours Every Day" (2026). The title reads like a listicle, but each hook comes with a concrete settings.json config. One of them auto-approves safe commands, which is worth pairing with the m6 safety lessons.
- Added StonerStack, "Claude Code Hooks Explained: Block Dangerous Commands with PreToolUse" (Aug 2026). It comes from a small channel (about 1.3k views), but it builds a deny hook step by step. Its script is PowerShell.
- No strong 2026 talk from Anthropic or AI Engineer about Claude Code hooks exists, so the newer additions come from individual creators.

### m10 MCP and plugins (4 → 6)
- Kept all 4.
- Added AI Engineer, "The Future of MCP — David Soria Parra, Anthropic" (Apr 2026).
- Added AI Engineer, "Combine Skills and MCP to Close the Context Gap — Pedro Rodrigues, Supabase" (May 2026).
- Not added: "Mods in Claude Code" (Claude, Oct 2026). The course doesn't cover mods yet. Add it if a mods lesson is written.

### m11 Spec-driven development (4 → 6)
- Kept all 4.
- Added IBM Technology, "Spec-Driven Development: AI Assisted Coding Explained" (2026).
- Added Net Ninja, "Spec Driven Workflow with Claude Code #1 - Making a /spec Command" (2026). It is the first part of a series and builds a custom command, not OpenSpec.

### m12 Automation and GitHub (4 → 6)
- Kept all 4.
- Added "Build a proactive agent workflow with Claude Code" (Claude, routines and /schedule, 2026).
- Added ExamPro, "Claude Code GitHub Actions & AI Automation" (2026).
- Runner-up, not added: AI Engineer, "How Anthropic Merges 30,000 Code Changes a Day" (Oct 2026).

### m13 Parallel development (4 → 6)
- Kept all 4.
- Added "Getting started with Claude Code Projects" (Claude, Oct 2026). Projects are in beta, so this may need updating.
- Added AI Engineer, "How One Founder Manages 20 AI Coding Agents at Once - Ryan Carson" (Nov 2026).

### m14 Capstone project (4 → 6)
- Kept all 4.
- Added Matt Pocock, "Building a REAL feature with Claude Code: every step explained" (2026).
- Added JavaScript Mastery, "Claude Code Full Course 2026 | How Senior Engineers Actually Build with AI" (2026). It is long and includes sponsor and coupon segments.

### m15 Real-world playbooks (0 → 6, all new)
- Onboarding: Edward Donner, "Claude Code in a 1 Million Line Codebase: What Works, What Doesn't" (2026).
- Bug from an issue: Damian Galarza, "Debug Production Errors in 5 Minutes with Claude Code" (Jan 2026). It uses the Sentry MCP and writes a failing test first.
- Tests for legacy code: Google Cloud Tech, "How to modernize legacy codebases using AI coding agents" (Aug 2026). **Note:** the demo uses Gemini, not Claude. The workflow (document build and tests, acceptance tests first, then plan, execute, verify) transfers, and the `why` says so.
- Refactors and dependency updates: AI Engineer, "Automating Large Scale Refactors with Parallel Agents - Robert Brennan, OpenHands" (Jan 2026). The demo uses OpenHands, not Claude Code.
- Framework and library migration: AI Engineer, "One Rule, One Throwaway Skill: Agent Migrations with ast-grep" (Dec 2026).
- Migration at scale: "Migrating the Messages API from Python to Rust" (Claude, Dec 2026).
- **Gaps:**
  - Lesson m15-6 (docs, PR descriptions and changelogs) has no dedicated video. Search results were thin how-to clips. The nearest strong talk is Matt Pocock's "Fixing the PR Bottleneck" (AI Engineer, Sep 2026), but it is about making PRs reviewable, not writing descriptions.
  - Lesson m15-3 has nothing Claude Code-specific of good quality.

### m16 Claude Code at work (0 → 6, all new)
- Where it runs: "Coding on the go with Claude Code" (Claude, Oct 2026). It covers cloud sessions, starting from the phone and parallel sessions.
- Cost: "Which Claude model should you use?" (Claude, Sep 2026). Its examples use Fable 5.1, but the cost reasoning is general.
- Cost and usage tracking: Dash0, "Claude Code Usage Monitoring with OpenTelemetry" (Sep 2026). It is made by an observability vendor, which the `why` mentions.
- Team rollout:
  - "Running an AI-native engineering org" (Claude, Code with Claude 2026, Fiona Fung).
  - "How Salesforce uses Claude Code" (Claude, Nov 2026).
- Agent SDK: AI Engineer, "Claude Agent SDK [Full Workshop] — Thariq Shihipar, Anthropic" (Jan 2026, 1 h 52 min). The newest alternative is ExamPro's Agent SDK tutorial (Sep 2026).
- **Gap:** lesson m16-4 (troubleshooting and staying current) has no video. The /doctor videos found were tiny, recent clips, and Claude's monthly "Everything new in Claude" roundups are about the whole Claude product and go out of date within weeks. Pointing to the official changelog in the lesson works better.
- Runners-up, not added:
  - DoorDash, Spotify and Ramp customer stories (all on the Claude channel).
  - "Patrick Collison on Claude Code at Stripe".

## Courses (3 → 6)
- Kept all 3. All return 200.
- **Moved in:** Anthropic Academy, "Introduction to subagents" (from m7). It is not new, so it is not marked `added`.
- **Added:** Anthropic Academy, "Introduction to agent skills". It is free and official, with 6 lessons on building, configuring, sharing and troubleshooting Skills in Claude Code. I left out the total duration because the page did not show one I could confirm.
- **Added:** DeepLearning.AI, "Agent Skills with Anthropic" (Elie Schoppik). The page lists it as free in its structured data, with 10 video lessons and about 2 h 19 min. It includes a "Skills with Claude Code" lesson. A paid "PRO" tier adds certificates only.
- **Considered, not added:**
  - Anthropic Academy "Introduction to Model Context Protocol" is about building MCP servers in Python, not using Claude Code.
  - "Deploying Claude Enterprise with Confidence" covers rollout of Claude Enterprise in general, not Claude Code.
  - Either could go in if the course wants extra reading for m10 or m16.

## Fields not verified
- **m9, TechWhistle "5 Claude Code Hooks That Save Me Hours Every Day" (wADob457JXk):** `year` and `length` are left out.
  - YouTube began rate-limiting watch pages (it redirects to google.com/sorry) before I could read this video's upload date and duration.
  - Search showed "9mo ago, 6:32", so the likely values are 2026 and 7 min. I have not confirmed them, so I did not guess.
  - The app's card already skips missing fields.
- Course entries keep `year: ""` and `length: ""`, as before.

## Provenance of the final file
- The final JSON was rebuilt at 12:08 on 2026-12-22 by the scripts in `scratchpad/videos/`, after another agent's run overwrote an earlier build script.
- `title`, `by` and liveness come from a fresh oEmbed run of all 95 videos at build time: all live, 0 mismatches.
- `year` and `length` come from watch-page reads I took between 11:47 and 11:54 the same day, before the rate limit started.
