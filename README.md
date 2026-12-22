<div align="center">

<a href="https://iammhador.github.io/agentic-coding/"><img src="web/public/og.png" alt="Agentic Coding with Claude Code: learn to build real software with Claude Code" width="720"></a>

# Agentic Coding with Claude Code

**A free, self-paced course for developers on building real software with an AI coding agent.**<br>
From your first session to running several agents in parallel.

[![Take the course](https://img.shields.io/badge/Take_the_course-2258e5?style=for-the-badge)](https://iammhador.github.io/agentic-coding/)
&nbsp;
[![Deploy](https://github.com/iammhador/agentic-coding/actions/workflows/pages.yml/badge.svg)](https://github.com/iammhador/agentic-coding/actions/workflows/pages.yml)

Also on Vercel: https://agentic-coding-dun.vercel.app

16 modules · 75 lessons · about 12 hours of reading and 24 of hands-on practice · 95 videos · 161 checked links · updated for Claude Code 2.1.354 (December 2026)

</div>

---

## What it is

A text-first course you read in the browser. Every lesson has worked examples, a hands-on exercise and a recap,
and every module ends with key terms, common mistakes and a short quiz. Module 14 is a capstone: build a
small team app from an empty folder using specs, hooks, subagents and parallel worktrees. Modules 15 and 16 cover
everyday playbooks and running Claude Code on a team.

It is written for working engineers. You should be comfortable with a terminal and git; you don't need any
experience with AI tools.

> This is an independent study course. It is not made by, affiliated with or endorsed by Anthropic.
> Facts are checked against the official documentation; where the docs and the course disagree, the docs win.

## What's inside

- **75 lessons** in 16 modules, with diagrams, prompts you can copy and exercises you run in a real repo
- **Video library**: 95 hand-picked talks and walkthroughs matched to the modules, plus free full courses
- **Tools and links**: 161 direct links to docs, skills, plugins and MCP servers, each checked by hand
- **Glossary** of 125 terms, a **cheat sheet** and **learning paths** for different goals
- **Your progress, notes and bookmarks**, saved in your browser (no account, nothing sent anywhere)
- Search everything with <kbd>Ctrl</kbd> <kbd>K</kbd>, move between lessons with <kbd>←</kbd> <kbd>→</kbd>, light and dark themes

## Syllabus

| # | Module | Lessons | What you'll learn |
| ---: | --- | ---: | --- |
| 1 | [Foundations](https://iammhador.github.io/agentic-coding/#m1) | 4 | What changes when an AI agent, not you, types most of the code, and what stays your job. |
| 2 | [Claude Code basics](https://iammhador.github.io/agentic-coding/#m2) | 8 | Install it, understand the agent loop, and drive a session with confidence. |
| 3 | [Context management](https://iammhador.github.io/agentic-coding/#m3) | 4 | The context window is the agent's working memory. Learn to fill it well and keep it clean. |
| 4 | [The core workflow](https://iammhador.github.io/agentic-coding/#m4) | 6 | Explore, plan, build, verify: the loop that turns an agent into a reliable teammate. |
| 5 | [CLAUDE.md and memory](https://iammhador.github.io/agentic-coding/#m5) | 4 | Give Claude the project knowledge a new senior hire would need on day one. |
| 6 | [Settings, permissions and safety](https://iammhador.github.io/agentic-coding/#m6) | 3 | Decide what Claude may do without asking, and make that decision once. |
| 7 | [Subagents](https://iammhador.github.io/agentic-coding/#m7) | 4 | Hand side work to isolated helpers so the main session stays focused. |
| 8 | [Skills](https://iammhador.github.io/agentic-coding/#m8) | 5 | Package know-how into folders Claude loads only when it needs them. |
| 9 | [Hooks](https://iammhador.github.io/agentic-coding/#m9) | 4 | Turn rules you keep repeating into code that runs every single time. |
| 10 | [MCP and plugins](https://iammhador.github.io/agentic-coding/#m10) | 4 | Connect Claude to browsers, databases and services, and bundle your setup for the team. |
| 11 | [Spec-driven development](https://iammhador.github.io/agentic-coding/#m11) | 4 | Agree on what to build in a written spec before an agent writes a line. |
| 12 | [Automation and GitHub](https://iammhador.github.io/agentic-coding/#m12) | 3 | Run Claude without a human at the keyboard: scripts, CI and pull requests. |
| 13 | [Parallel development](https://iammhador.github.io/agentic-coding/#m13) | 4 | Run several agents at once without them tripping over each other. |
| 14 | [Capstone project](https://iammhador.github.io/agentic-coding/#m14) | 6 | Build a small but real app from an empty folder using everything in the course. |
| 15 | [Real-world playbooks](https://iammhador.github.io/agentic-coding/#m15) | 6 | Step-by-step recipes for the work you actually do: bugs, tests, refactors, upgrades and docs. |
| 16 | [Claude Code at work](https://iammhador.github.io/agentic-coding/#m16) | 5 | Run it in your IDE and team, keep costs predictable, fix problems, and build your own agents. |

## Run it locally

```bash
git clone https://github.com/iammhador/agentic-coding.git
cd agentic-coding/web
npm install
npm run dev     # syncs the course content into the app, then starts Vite
npm run build   # production build in web/dist
```

Every push to `main` builds `web/` and deploys it to GitHub Pages (`.github/workflows/pages.yml`).

## Project layout

| Path | What it is |
| --- | --- |
| `course.js` | Syllabus: module and lesson ids, titles, minutes |
| `content/` | Lesson bodies as HTML fragments (`m01.html` … `m16.html`, `cheatsheet.html`) |
| `videos.js` | Video library |
| `data/` | Deep-dive extras, illustrations and per-lesson links |
| `research/` | Fact sheets the lessons are checked against, with sources |
| `web/` | React, Vite and Tailwind app that renders the course |
| `index.html`, `app.js`, `style.css` | The original zero-build static version |
| `brand/` | Logo concepts and final marks |
| `WRITING.md`, `DIAGRAMS.md` | Authoring guides for lessons and diagrams |

Edit lessons in `content/` and `data/`, not in `web/public/content/`: the sync script overwrites those copies.

## Contributing

Found an outdated fact, a broken link or a better video? [Open an issue](https://github.com/iammhador/agentic-coding/issues/new/choose).
The templates ask for the lesson and a source, which is all that's needed to fix it. Pull requests are welcome too;
read [`WRITING.md`](WRITING.md) first so new text matches the rest of the course.
