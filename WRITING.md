# Writing guide: Agentic Coding with Claude Code

You are writing lessons for a self-paced, text-based course that teaches working software engineers to build production software with Claude Code, from beginner to advanced. The course is original. Do not mention, quote or imitate any other course.

## Sources of truth
- `research/core-facts.md`: Claude Code core (install, sessions, modes, commands, context, CLAUDE.md, settings, checkpoints)
- `research/extensions-facts.md`: subagents, skills, hooks, MCP, plugins, headless, GitHub, parallel work
- `research/sdd-parallel-facts.md`: OpenSpec, Spec Kit, Conductor, git worktrees
- `course.js`: the syllabus. Lesson ids, titles and minutes are fixed there. Do not rename lessons.

Every command, flag, file path, setting key, hook event, frontmatter field and keyboard shortcut you write must match the fact sheets. If a fact sheet marks something UNVERIFIED or doesn't cover it, either leave it out or phrase it carefully ("check `/help` for the current list"). Never invent flags or settings. Prefer a smaller, correct lesson to a bigger, wrong one.

## Audience
Working engineers (backend, frontend or full-stack) who ship code and are comfortable with git and the terminal, but may be new to Claude Code. Examples should use a mix of stacks: mostly Node/TypeScript (Next.js, Express) and PHP/Laravel, with Python occasionally. Explain why, not only how. Write like a senior engineer mentoring a colleague: direct, concrete, a little opinionated, no hype.

## Output format
One file per module: `content/m01.html` … `content/m16.html` (two-digit numbers). Reference pages such as `cheatsheet.html` are exempt from the lead, Try it and recap requirements. Write an HTML fragment only, with no `<html>`, `<head>` or `<body>`. Each lesson is one `<section>` whose id is the lesson id from course.js:

```html
<section id="m3-2">
  <p class="lead">One or two sentences: what you'll learn and why it matters.</p>
  ...lesson body...
  <div class="try">...</div>
  <div class="recap">...</div>
</section>
```

Do NOT include the lesson title as an `<h1>`, because the page renders it. Start with `<p class="lead">`.

## Building blocks (use only these classes)
- Headings: `<h2>` for main sections (3–5 per lesson) and `<h3>` for subsections. Write headings that state the point, e.g. "Plan mode stops Claude from editing" rather than "Plan mode".
- Code: `<pre data-label="optional caption"><code class="language-bash">…</code></pre>`. Languages: bash, json, yaml, markdown, typescript, javascript, php, python. Escape `<`, `>` and `&` inside code. A Copy button is added automatically. Keep code blocks short and runnable.
- Terminal transcript (to show what a Claude Code session looks like):
  ```html
  <div class="term"><div class="chrome"><i></i><i></i><i></i><span>~/app · claude</span></div><div class="body"><span class="u">user prompt here</span>
  <span class="t">⏺ Read</span> src/app.ts
  <span class="d">dim text</span>  <span class="g">green ok</span>  <span class="y">yellow</span>  <span class="r">red</span></div></div>
  ```
  `.body` uses `white-space: pre`, so write real line breaks and no `<br>`. Illustrative transcripts are fine, but keep their output plausible and don't claim exact UI wording you can't verify.
- Callouts: `<div class="note">`, `<div class="tip">`, `<div class="warn">` with `<p>` inside. Use at most 3 per lesson.
- Comparison of weak vs strong (prompts, CLAUDE.md lines, etc.): `<div class="cmp"><div><p>weak…</p></div><div class="good"><p>strong…</p></div></div>`
- Ordered process: `<ol class="steps"><li><b>Step title</b>Explanation…</li></ol>`
- Tables: a plain `<table>` with `<thead>`. Keep them to 4 columns or fewer.
- Exercise (REQUIRED, exactly one per lesson, near the end):
  ```html
  <div class="try"><h3>Try it</h3><ol><li>…</li></ol><p>What to notice: …</p></div>
  ```
  Make it concrete and doable in 5–15 minutes on the learner's own codebase (or the practice repo from lesson 1.4).
- Recap (REQUIRED, last element):
  ```html
  <div class="recap"><h2>Recap</h2><ul class="check"><li>…</li></ul>
  <details class="quiz"><summary>Question?</summary><p>Answer.</p></details>
  </div>
  ```
  3–5 checklist items and 2 quiz questions that test understanding, not trivia.

## Length and style
- 700–1,300 words of prose per lesson, plus code. Match the minutes in course.js roughly (about 120 words a minute, plus exercise time).
- Short paragraphs. Concrete examples beat abstractions. Show real prompts in `<code>` or in transcripts.
- American English, sentence case headings, no emoji, no marketing language ("supercharge", "game-changer", "unlock").
- Don't repeat what an earlier lesson covered in depth. Link back instead, e.g. `<a href="#m3-3">lesson 3.3</a>` (hash = lesson id).
- Don't invent statistics, studies, testimonials or quotes. Don't name real people.
- Valid HTML: close every tag and escape `&` as `&amp;` in text.

## Recurring practice project
Lesson 1.4 sets the learner up with a practice repo: either their own codebase on a `claude-practice` branch, or a small sample app. Exercises may assume either one. The capstone (module 14) builds "Standup", a small team standup log app (Next.js + TypeScript + SQLite via Prisma, Playwright for end-to-end tests). Other modules may mention it as an example, but they must not depend on it.
