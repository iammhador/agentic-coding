import { motion } from "motion/react"
import {
  ArrowRight, BookOpen, Clock, PlayCircle, Search, Sparkles, Target, Terminal, Trophy, Layers3, BrainCircuit,
  CheckCircle2, Route, Link2, ImageIcon, NotebookPen, GraduationCap,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { AgentLoop } from "@/components/course/AgentLoop"
import { Illustration, SectionHead, VideoCard, CourseRow, fade } from "@/components/course/bits"
import { modules, lessons, totalMinutes, videoCount, courses, paths, pathMinutes, fmtHours, moduleById, glossary, resourceCount, CHECKED, CC_VERSION, allVideos, isNew } from "@/data"
import { useDone } from "@/lib/store"
import { ScrollRow } from "@/components/course/ScrollRow"
import { cn } from "@/lib/utils"

const faqs = [
  { q: "Who is this course for?", a: "Working developers who already ship code and want to use Claude Code well: backend, frontend or full-stack, in any language. You need to be comfortable with a terminal and git. You do not need any prior Claude Code experience." },
  { q: "I'm new to the terminal or to coding. Where do I start?", a: "Start with the Get productive path and read the diagrams first: each one shows the idea before the details. Module 1 explains what an agent is, and lesson 2.1 walks through installing everything. If a lesson assumes git or a terminal skill you don't have yet, the Tools and links page has the official install guides for Git, Node.js and the rest." },
  { q: "Where do I find the things to install?", a: "Every lesson that installs or references a tool has a Tools and links box with direct buttons, and the Tools and links page in the top menu gathers all of them, including ready-made skills, plugins and MCP servers with their exact install commands." },
  { q: "Do I need a paid Claude plan?", a: "A paid Claude plan is recommended so you can practise without hitting limits. Lesson 2.1 covers the sign-in options." },
  { q: "Which stack do the examples use?", a: "Mostly Node and TypeScript (Next.js, Express) and PHP with Laravel, with some Python. The workflows themselves work in any stack, and every exercise runs on your own codebase." },
  { q: "How current is it?", a: `Commands, settings and file formats were checked against the official Claude Code documentation in ${CHECKED} (Claude Code ${CC_VERSION}). Claude Code changes quickly, so if something on screen looks different, the official docs win.` },
  { q: "Where is my progress saved?", a: "In this browser only. Completed lessons and quiz scores stay here between visits, but they won't follow you to another device or browser." },
  { q: "Is this an official Anthropic course?", a: "No. It is an independent study course. Claude and Claude Code are Anthropic's trademarks. The video library links to Anthropic's own free courses if you want the official ones too." },
]

const features = [
  { icon: Terminal, t: "Hands-on every lesson", d: "Each lesson ends with a 5–15 minute exercise on your own code. That is where the learning sticks." },
  { icon: Target, t: "Module quizzes", d: "Five judgment questions per module, with an explanation for every answer and your best score saved." },
  { icon: BrainCircuit, t: "Deep-dive pages", d: "Learning outcomes, key terms, common mistakes and official doc links for every module." },
  { icon: Search, t: "Search everything", d: `Press Ctrl K to search all ${lessons.length} lessons, the glossary and every command mentioned in the course.` },
  { icon: Link2, t: "One-click tools and links", d: "Every install, skill, MCP server and doc the course mentions has a direct, checked link, gathered on one resources page." },
  { icon: ImageIcon, t: "Diagrams that explain", d: "Simple diagrams show how each concept works at a glance, so the ideas click before you touch the keyboard." },
  { icon: PlayCircle, t: "Curated videos", d: `${videoCount} hand-picked talks and walkthroughs, checked link by link, matched to each module.` },
  { icon: Layers3, t: "Real capstone", d: "Build a small team app from an empty folder using every technique: specs, hooks, subagents and parallel worktrees." },
  { icon: NotebookPen, t: "Your notes and bookmarks", d: "Bookmark any lesson and keep private notes as you go. Find them all on your progress page." },
]

export function Home() {
  const { done } = useDone()
  const doneCount = lessons.filter((l) => done.has(l.id)).length
  const next = lessons.find((l) => !done.has(l.id))
  const started = doneCount > 0
  const fresh = allVideos.filter(isNew).slice(0, 10)

  return (
    <div>
      {/* hero */}
      <section className="relative overflow-hidden border-b">
        <div className="glow pointer-events-none absolute inset-0 opacity-80" />
        <div className="grid-bg pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-10 px-4 pt-12 pb-14 md:gap-12 md:px-6 md:pt-20 md:pb-24 lg:grid-cols-[1.12fr_1fr]">
          <motion.div {...fade}>
            <a href="#m16" className="inline-flex items-center gap-2 rounded-full border bg-background/80 py-1 pr-3 pl-2 text-[13px] font-medium text-muted-foreground backdrop-blur transition-colors hover:text-foreground">
              <span className="relative grid size-2 place-items-center"><span className="absolute size-2 animate-ping rounded-full bg-ok/60 motion-reduce:hidden" /><span className="size-2 rounded-full bg-ok" /></span>
              Updated for Claude Code {CC_VERSION.split(".").slice(0, 2).join(".")} in {CHECKED}
            </a>
            <h1 className="mt-6 text-[2.75rem] leading-[1] font-bold text-balance sm:text-6xl md:text-[4.6rem] md:leading-[0.98]">
              Learn to build real software with Claude Code<span aria-hidden="true" className="caret ml-[0.12em] inline-block h-[0.78em] w-[0.36em] translate-y-[0.06em] rounded-[0.08em] bg-warm" />
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
              A free, self-paced course for developers. Go from your first session to running several agents in parallel, with a hands-on exercise in every lesson.
            </p>
            <div className="mt-9 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              <Button asChild className="h-12 rounded-xl px-6 text-[15px] shadow-[0_14px_30px_-14px_var(--brand)]">
                <a href={"#" + (next?.id ?? "m1-1")}>
                  {started && next ? <>Continue: lesson {next.n}</> : started ? "Review the course" : "Start learning"} <ArrowRight />
                </a>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-xl bg-background/70 px-6 text-[15px] backdrop-blur">
                <a href="#paths"><Route /> Choose a path</a>
              </Button>
            </div>
            <p className="mt-7 text-sm text-muted-foreground">
              <span className="font-medium text-foreground tabular-nums">{modules.length}</span> modules, <span className="font-medium text-foreground tabular-nums">{lessons.length}</span> lessons, about <span className="font-medium text-foreground">{fmtHours(totalMinutes)}</span> of study. Free, no account needed.
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} className="mx-auto w-full max-w-[360px] px-2 sm:max-w-none sm:px-10 sm:py-6">
            <AgentLoop />
          </motion.div>
        </div>
      </section>

      {/* continue card */}
      {started ? (
        <section className="mx-auto max-w-[1240px] px-4 pt-10 md:px-6">
          <div className="flex flex-wrap items-center gap-5 rounded-2xl border bg-card p-5 shadow-lift">
            <div className="grid size-12 place-items-center rounded-xl bg-brand-soft text-primary"><Trophy className="size-6" /></div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">You've completed {doneCount} of {lessons.length} lessons</p>
              <div className="mt-2 h-2 max-w-md overflow-hidden rounded-full bg-muted">
                <motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: (doneCount / lessons.length) * 100 + "%" }} transition={{ duration: 0.8 }} />
              </div>
            </div>
            {next ? (
              <Button asChild className="h-auto min-h-11 max-w-full shrink rounded-xl px-5 py-2.5 text-left whitespace-normal">
                <a href={"#" + next.id}>Next: {next.title} <ArrowRight /></a>
              </Button>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* paths */}
      <section id="paths" className="mx-auto max-w-[1240px] scroll-mt-20 px-4 py-16 md:px-6 md:py-20">
        <SectionHead title="Start where you are" desc="New to Claude Code? Take the paths in order. Already using it daily? Jump straight to the path you need." />
        <div className={cn("mt-10 grid gap-5 md:grid-cols-2", paths.length > 3 ? "xl:grid-cols-4" : "lg:grid-cols-3")}>
          {paths.map((p, k) => {
            const ls = p.modules.flatMap((id) => moduleById[id].lessons)
            const d = ls.filter((l) => done.has(l.id)).length
            const first = ls.find((l) => !done.has(l.id)) ?? ls[0]
            return (
              <motion.a
                key={p.id}
                href={"#" + first.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * k, duration: 0.4 }}
                className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card p-6 transition-[border-color,box-shadow] hover:border-primary/35 hover:shadow-lift"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-medium" title={`Level ${k + 1} of ${paths.length}`}>
                    <span className="flex items-end gap-[3px]" aria-hidden="true">
                      {paths.map((_, b) => <i key={b} className={cn("w-[5px] rounded-[2px]", b <= k ? "bg-primary" : "bg-border")} style={{ height: 6 + b * 3 }} />)}
                    </span>
                    {p.level}
                  </span>
                  <span className="flex items-center gap-1 text-sm text-muted-foreground"><Clock className="size-3.5" /> {fmtHours(pathMinutes(p.modules))}</span>
                </div>
                <h3 className="mt-5 text-[1.4rem] leading-tight font-bold">{p.title}</h3>
                <p className="mt-2 text-[15px] text-muted-foreground">{p.desc}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {p.modules.map((id) => {
                    const m = moduleById[id]
                    return (
                      <span key={id} className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs font-medium text-foreground/80">
                        <m.icon className="size-3.5 text-primary" /> {m.title}
                      </span>
                    )
                  })}
                </div>
                <div className="mt-auto flex items-center justify-between pt-6 text-sm font-medium">
                  <span className="text-muted-foreground tabular-nums">{d}/{ls.length} lessons done</span>
                  <span className="flex items-center gap-1 text-primary">{d ? "Continue" : "Start path"} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
                </div>
              </motion.a>
            )
          })}
        </div>
      </section>

      {/* modules */}
      <section id="syllabus" className="scroll-mt-20 border-y bg-muted/30">
        <div className="mx-auto max-w-[1240px] px-4 py-16 md:px-6 md:py-20">
          <SectionHead title={`${modules.length} modules, from first prompt to production work`} desc="Each module has short lessons, an overview page with key terms and common mistakes, a quiz, and videos to go deeper." />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((m, k) => {
              const d = m.lessons.filter((l) => done.has(l.id)).length
              const pct = d / m.lessons.length
              return (
                <motion.a
                  key={m.id}
                  href={"#" + m.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(k * 0.03, 0.3), duration: 0.4 }}
                  className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-[border-color,box-shadow] hover:border-primary/35 hover:shadow-lift"
                >
                  <div className="relative border-b bg-[radial-gradient(120%_90%_at_50%_100%,var(--brand-soft),transparent_70%)]">
                    <Illustration id={m.id} className="mx-auto h-40 w-full max-w-[300px] transition-transform duration-500 group-hover:scale-[1.03]" />
                    {pct === 1 ? <CheckCircle2 className="absolute top-3 right-3 size-5 text-ok" /> : null}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="flex items-baseline gap-2.5 text-[1.2rem] leading-snug font-bold"><span className="text-muted-foreground/60 tabular-nums">{m.n}</span>{m.title}</h3>
                    <p className="mt-2 text-[14.5px] text-muted-foreground">{m.blurb}</p>
                    <div className="mt-auto pt-5">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="flex items-center gap-3">
                          <span className="flex items-center gap-1"><BookOpen className="size-3.5" />{m.lessons.length} lessons</span>
                          <span className="flex items-center gap-1"><Clock className="size-3.5" />{fmtHours(m.minutes)}</span>
                        </span>
                        <span className="tabular-nums">{d}/{m.lessons.length}</span>
                      </div>
                      <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: pct * 100 + "%" }} /></div>
                    </div>
                  </div>
                </motion.a>
              )
            })}
          </div>
        </div>
      </section>

      {/* features */}
      <section className="mx-auto max-w-[1240px] px-4 py-16 md:px-6 md:py-24">
        <SectionHead title="Built for learning by doing" desc="Every lesson follows the same rhythm, so you always know what comes next." />
        <ol className="relative mt-12 grid gap-8 md:grid-cols-4 md:gap-6">
          <span aria-hidden="true" className="absolute top-5 right-[12%] left-[12%] hidden h-px bg-[linear-gradient(to_right,var(--border)_60%,transparent_0)] bg-[length:8px_1px] md:block" />
          {[
            ["Read the lesson", "Short and practical, with real prompts and code you can copy."],
            ["Do the exercise", "Run it on your own repo or the practice branch, in 5 to 15 minutes."],
            ["Mark it complete", "Your progress and the next lesson are remembered in this browser."],
            ["Take the quiz", "Five judgment questions at the end of each module, with explanations."],
          ].map(([t, d], k) => (
            <li key={t} className="relative flex gap-4 md:block md:text-center">
              <span className={cn("relative z-10 grid size-10 shrink-0 place-items-center rounded-full border font-display text-[15px] font-bold tabular-nums md:mx-auto", k === 0 ? "border-primary bg-primary text-primary-foreground" : "bg-background")}>{k + 1}</span>
              <div className="md:mt-4">
                <p className="font-display text-lg font-bold">{t}</p>
                <p className="mt-1 text-[15px] text-muted-foreground md:mx-auto md:max-w-[15rem]">{d}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-16 grid gap-x-12 gap-y-9 border-t pt-12 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.t}>
              <h3 className="flex items-center gap-2.5 text-[1.05rem] font-bold"><f.icon className="size-[18px] text-primary" /> {f.t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* free courses */}
      {courses.length ? (
        <section className="border-y bg-muted/30">
          <div className="mx-auto max-w-[1240px] px-4 py-16 md:px-6">
            <SectionHead title="Fresh talks and free courses" desc={`${videoCount} hand-picked videos matched to the modules, refreshed in ${CHECKED}. Start with the newest, or take a free full course.`}>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" className="h-11 rounded-xl px-5"><a href="#videos"><PlayCircle /> Open the video library</a></Button>
                {resourceCount ? <Button asChild variant="outline" className="h-11 rounded-xl px-5"><a href="#resources"><Link2 /> Tools and links ({resourceCount})</a></Button> : null}
              </div>
            </SectionHead>
            {fresh.length ? (
              <>
                <h3 className="mt-12 mb-4 flex items-center gap-2 text-lg font-bold"><Sparkles className="size-5 text-primary" /> Recently added</h3>
                <ScrollRow label="Recently added videos" innerClassName="gap-4 pb-1">
                  {fresh.map((v) => <div key={v.url} className="w-[78vw] max-w-[290px] shrink-0 sm:w-[290px]"><VideoCard v={v} /></div>)}
                </ScrollRow>
              </>
            ) : null}
            <h3 className="mt-12 mb-3 flex items-center gap-2 text-lg font-bold"><GraduationCap className="size-5 text-primary" /> Free full courses</h3>
            <div className="grid gap-x-10 gap-y-2 md:grid-cols-2">
              {courses.slice(0, 6).map((v) => <CourseRow key={v.url} v={v} />)}
            </div>
          </div>
        </section>
      ) : null}

      {/* faq */}
      <section className="mx-auto grid max-w-[1240px] gap-10 px-4 py-16 md:px-6 md:py-20 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <SectionHead title="Questions, answered" desc={`Can't find something? Search the course with Ctrl K, or browse the glossary of ${glossary.length} key terms.`} />
          <Button asChild variant="outline" className="mt-6 h-11 rounded-xl px-5"><a href="#glossary">Open the glossary</a></Button>
        </div>
        <Accordion type="single" collapsible className="rounded-2xl border bg-card px-6 shadow-lift">
          {faqs.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="py-4 text-[15.5px]">{f.q}</AccordionTrigger>
              <AccordionContent className="text-[15px] leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  )
}
