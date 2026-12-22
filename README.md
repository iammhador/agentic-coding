# Claude Code field course

**Take the course: https://iammhador.github.io/claude-code-course/**

A free, self-paced, text-based course for working engineers on building production software with Claude Code — from installing it to running several agents in parallel. 16 modules, 74 lessons, each with examples, a hands-on exercise and a recap, plus a cheat sheet, a curated video library and a capstone.

## Layout

| Path | What it is |
| --- | --- |
| `course.js` | Syllabus: module and lesson ids, titles, minutes |
| `content/` | Lesson bodies as HTML fragments (`m01.html` … `m16.html`, `cheatsheet.html`) |
| `videos.js` | Video library |
| `data/` | Deep-dive extras, illustrations and per-lesson resources |
| `research/` | Fact sheets the lessons are checked against |
| `index.html`, `app.js`, `style.css` | Original zero-build static site |
| `web/` | React + Vite + Tailwind app that renders the course |
| `brand/` | Logo concepts and final marks |
| `WRITING.md`, `DIAGRAMS.md` | Authoring guides for lessons and diagrams |

## Run it

Static version: open `index.html` through any local server, e.g. `python3 -m http.server`.

React app:

```bash
cd web
npm install
npm run dev     # syncs ../content, ../data, course.js and videos.js into the app, then starts Vite
npm run build   # production build in web/dist
```

Edit lessons in `content/` and `data/`, not in `web/public/content/` — the sync script overwrites those copies.
