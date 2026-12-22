import { motion } from "motion/react"
import {
  ArrowRight, BookOpen, Clock, PlayCircle, Search, Sparkles, Target, Terminal, Trophy, ListChecks, Layers3, BrainCircuit,
  CheckCircle2, Route, Link2, ImageIcon, NotebookPen, GraduationCap,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { AgentLoop } from "@/components/course/AgentLoop"
import { Illustration, SectionHead, VideoCard, fade } from "@/components/course/bits"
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
        <div className="glow pointer-events-none absolute inset-0" />
        <div className="grid-bg pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-8 px-4 pt-10 pb-12 md:gap-12 md:px-6 md:py-20 lg:grid-cols-[1.05fr_1fr]">
          <motion.div {...fade}>
            <Badge variant="outline" className="h-7 gap-1.5 rounded-full bg-background/70 px-3 text-[13px] backdrop-blur">
              <Sparkles className="size-3.5 text-primary" /> Updated for Claude Code {CC_VERSION.split(".").slice(0, 2).join(".")}, {CHECKED}
            </Badge>
            <h1 className="mt-5 text-[2.35rem] leading-[1.08] font-semibold tracking-tight text-balance md:text-6xl md:leading-[1.04]">
              Learn to build real software with <span className="bg-gradient-to-r from-primary to-[color-mix(in_oklab,var(--brand)_55%,#7c3aed)] bg-clip-text text-transparent">Claude Code</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground md:text-xl">
              A free, self-paced course for developers. Go from your first session to running several agents in parallel, with a hands-on exercise in every lesson.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              <Button asChild className="h-12 rounded-xl px-6 text-[15px] shadow-[0_14px_30px_-14px_var(--brand)]">
                <a href={"#" + (next?.id ?? "m1-1")}>
                  {started && next ? <>Continue: lesson {next.n}</> : started ? "Review the course" : "Start learning"} <ArrowRight />
                </a>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-xl px-6 text-[15px]">
                <a href="#paths"><Route /> Choose a path</a>
              </Button>
            </div>
            <dl className="mt-8 grid max-w-lg grid-cols-4 gap-3 md:mt-10 md:gap-4">
              {[
                [modules.length, "modules"],
                [lessons.length, "lessons"],
                [fmtHours(totalMinutes), "of study"],
                [videoCount, "videos"],
              ].map(([v, l]) => (
                <div key={String(l)}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-2xl font-semibold tabular-nums md:text-3xl">{v}</dd>
                  <dd className="text-sm text-muted-foreground">{l}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} className="mx-auto w-full max-w-[340px] px-2 sm:max-w-none sm:px-10 sm:py-6">
            <AgentLoop />
          </motion.div>
        </div>
      </section>

      {/* continue card */}
      {started ? (
        <section className="mx-auto max-w-[1240px] px-4 pt-10 md:px-6">
          <div className="flex flex-wrap items-center gap-5 rounded-2xl border bg-card p-5 shadow-sm">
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
        <SectionHead eyebrow="Learning paths" title="Start where you are" desc="New to Claude Code? Take the paths in order. Already using it daily? Jump straight to the path you need." />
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
                className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_24px_50px_-28px_var(--brand)]"
              >
                <div className="flex items-center justify-between">
                  <Badge className={cn("rounded-full", k === 0 ? "bg-ok/15 text-ok" : k === 1 ? "bg-brand-soft text-primary" : k === 2 ? "bg-warm/20 text-[color-mix(in_oklab,var(--warm)_60%,var(--foreground))]" : "bg-foreground text-background")}>{p.level}</Badge>
                  <span className="flex items-center gap-1 text-sm text-muted-foreground"><Clock className="size-3.5" /> {fmtHours(pathMinutes(p.modules))}</span>
                </div>
                <h3 className="mt-4 text-xl font-semibold">{p.title}</h3>
                <p className="mt-2 text-[15px] text-muted-foreground">{p.desc}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {p.modules.map((id) => {
                    const m = moduleById[id]
                    return (
                      <span key={id} className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-2 py-1 text-xs font-medium">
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
          <SectionHead eyebrow="Syllabus" title={`${modules.length} modules, from first prompt to production work`} desc="Each module has short lessons, an overview page with key terms and common mistakes, a quiz, and videos to go deeper." />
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
                  className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_24px_50px_-28px_var(--brand)]"
                >
                  <div className="relative border-b bg-gradient-to-br from-brand-soft/60 to-transparent">
                    <Illustration id={m.id} className="mx-auto h-40 w-full max-w-[300px] transition-transform duration-500 group-hover:scale-[1.04]" />
                    <span className="absolute top-3 left-3 rounded-lg border bg-background/80 px-2 py-0.5 text-xs font-semibold tabular-nums backdrop-blur">Module {m.n}</span>
                    {pct === 1 ? <CheckCircle2 className="absolute top-3 right-3 size-5 text-ok" /> : null}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="flex items-center gap-2 text-lg font-semibold"><m.icon className="size-4.5 text-primary" /> {m.title}</h3>
                    <p className="mt-2 text-[14.5px] text-muted-foreground">{m.blurb}</p>
                    <div className="mt-auto pt-5">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="flex items-center gap-3">
                          <span className="flex items-center gap-1"><BookOpen className="size-3.5" />{m.lessons.length} lessons</span>
                          <span className="flex items-center gap-1"><Clock className="size-3.5" />{fmtHours(m.minutes)}</span>
                        </span>
                        <span className="tabular-nums">{d}/{m.lessons.length}</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: pct * 100 + "%" }} /></div>
                    </div>
                  </div>
                </motion.a>
              )
            })}
          </div>
        </div>
      </section>

      {/* features */}
      <section className="mx-auto max-w-[1240px] px-4 py-16 md:px-6 md:py-20">
        <SectionHead eyebrow="How it works" title="Built for learning by doing" />
        <div className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.t} className="flex gap-4">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl border bg-card text-primary shadow-sm"><f.icon className="size-5" /></div>
              <div>
                <h3 className="font-semibold">{f.t}</h3>
                <p className="mt-1 text-[15px] text-muted-foreground">{f.d}</p>
              </div>
            </div>
          ))}
        </div>
        <ol className="mt-14 grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-4">
          {[
            [BookOpen, "Read the lesson", "Short, practical, with real prompts and code."],
            [Terminal, "Do the exercise", "Run it on your own repo or the practice branch."],
            [ListChecks, "Mark it complete", "Your progress and next lesson are remembered."],
            [Target, "Take the quiz", "Check your judgment at the end of each module."],
          ].map(([Icon, t, d], k) => {
            const I = Icon as typeof BookOpen
            return (
              <li key={String(t)} className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{k + 1}</span>
                <div>
                  <p className="flex items-center gap-1.5 font-medium"><I className="size-4 text-primary" /> {String(t)}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{String(d)}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      {/* free courses */}
      {courses.length ? (
        <section className="border-y bg-muted/30">
          <div className="mx-auto max-w-[1240px] px-4 py-16 md:px-6">
            <SectionHead eyebrow="Watch alongside" title="Fresh talks and free courses" desc={`${videoCount} hand-picked videos matched to the modules, refreshed in ${CHECKED}. Start with the newest, or take a free full course.`}>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" className="h-11 rounded-xl px-5"><a href="#videos"><PlayCircle /> Open the video library</a></Button>
                {resourceCount ? <Button asChild variant="outline" className="h-11 rounded-xl px-5"><a href="#resources"><Link2 /> Tools and links ({resourceCount})</a></Button> : null}
              </div>
            </SectionHead>
            {fresh.length ? (
              <>
                <h3 className="mt-10 mb-4 flex items-center gap-2 font-semibold"><Sparkles className="size-4.5 text-primary" /> Recently added</h3>
                <ScrollRow label="Recently added videos" innerClassName="gap-4 pb-1">
                  {fresh.map((v) => <div key={v.url} className="w-[78vw] max-w-[290px] shrink-0 sm:w-[290px]"><VideoCard v={v} /></div>)}
                </ScrollRow>
              </>
            ) : null}
            <h3 className="mt-10 mb-4 flex items-center gap-2 font-semibold"><GraduationCap className="size-4.5 text-primary" /> Free full courses</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {courses.slice(0, 6).map((v) => <VideoCard key={v.url} v={v} />)}
            </div>
          </div>
        </section>
      ) : null}

      {/* faq */}
      <section className="mx-auto grid max-w-[1240px] gap-10 px-4 py-16 md:px-6 md:py-20 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <SectionHead eyebrow="FAQ" title="Questions, answered" desc={`Can't find something? Search the course with Ctrl K, or browse the glossary of ${glossary.length} key terms.`} />
          <Button asChild variant="outline" className="mt-6 h-11 rounded-xl px-5"><a href="#glossary">Open the glossary</a></Button>
        </div>
        <Accordion type="single" collapsible className="rounded-2xl border bg-card px-5">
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
