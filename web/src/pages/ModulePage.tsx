import { useState } from "react"
import { motion } from "motion/react"
import { ArrowRight, BookOpen, CheckCircle2, Circle, Clock, ExternalLink, Lightbulb, Target, TriangleAlert, PlayCircle, BookA, FileText, Link2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Illustration, VideoCard, fade } from "@/components/course/bits"
import { Quiz } from "@/components/course/Quiz"
import { extraFor, videosFor, modules, fmtHours, linksFor, type Module } from "@/data"
import { KindBadge } from "@/components/course/Links"
import { useDone, useQuizScores } from "@/lib/store"
import { ScrollRow } from "@/components/course/ScrollRow"
import { cn } from "@/lib/utils"

export function ModulePage({ m }: { m: Module }) {
  const [tab, setTab] = useState("lessons")
  const openTab = (t: string) => {
    setTab(t)
    document.getElementById("module-tabs")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })
  }
  const { done } = useDone()
  const { scores } = useQuizScores()
  const x = extraFor(m.id)
  const modLinks = [...new Map(m.lessons.flatMap((l) => linksFor(l.id)).map((l) => [l.url, l])).values()].slice(0, 8)
  const vids = videosFor(m.id)
  const d = m.lessons.filter((l) => done.has(l.id)).length
  const next = m.lessons.find((l) => !done.has(l.id)) ?? m.lessons[0]
  const prevM = modules[m.n - 2]
  const nextM = modules[m.n]

  return (
    <div>
      <section className="relative overflow-hidden border-b">
        <div className="glow pointer-events-none absolute inset-0 opacity-70" />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-8 px-4 py-10 md:px-6 md:py-14 lg:grid-cols-[1.3fr_1fr]">
          <motion.div {...fade}>
            <nav className="mb-4 text-sm text-muted-foreground" aria-label="Breadcrumb">
              <a href="#syllabus" className="hover:text-foreground">Syllabus</a> <span className="mx-1.5">/</span> Module {m.n}
            </nav>
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground shadow-[0_10px_24px_-10px_var(--brand)]"><m.icon className="size-5" /></span>
              <Badge variant="outline" className="rounded-full">Module {m.n} of {modules.length}</Badge>
            </div>
            <h1 className="mt-5 text-[2.6rem] leading-[1.02] font-bold text-balance md:text-[3.6rem]">{m.title}</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{x?.summary ?? m.blurb}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><BookOpen className="size-4" /> {m.lessons.length} lessons</span>
              <span className="flex items-center gap-1.5"><Clock className="size-4" /> {fmtHours(m.minutes)}</span>
              {vids.length ? <span className="flex items-center gap-1.5"><PlayCircle className="size-4" /> {vids.length} videos</span> : null}
              {x?.quiz.length ? <span className="flex items-center gap-1.5"><Target className="size-4" /> Quiz {scores[m.id] !== undefined ? `best ${scores[m.id]}/${x.quiz.length}` : `${x.quiz.length} questions`}</span> : null}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Button asChild className="h-12 rounded-xl px-6 text-[15px] shadow-[0_14px_30px_-14px_var(--brand)]">
                <a href={"#" + next.id}>{d === 0 ? "Start module" : d === m.lessons.length ? "Review module" : `Continue: ${next.n}`} <ArrowRight /></a>
              </Button>
              <div className="flex items-center gap-3 text-sm">
                <div className="h-2 w-36 overflow-hidden rounded-full bg-muted"><motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: (d / m.lessons.length) * 100 + "%" }} /></div>
                <span className="tabular-nums text-muted-foreground">{d}/{m.lessons.length} done</span>
              </div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="rounded-3xl border bg-card/70 p-4 shadow-sm backdrop-blur">
            <Illustration id={m.id} className="w-full" />
          </motion.div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-10 md:px-6 lg:grid-cols-[1fr_320px]">
        <Tabs value={tab} onValueChange={setTab} className="min-w-0">
          <ScrollRow className="mb-6 scroll-mt-20" innerClassName="gap-0">
          <span id="module-tabs" className="sr-only" />
          <TabsList className="justify-start gap-1 rounded-xl p-1 group-data-horizontal/tabs:h-auto">
            <TabsTrigger value="lessons" className="h-9 px-3"><BookOpen /> Lessons</TabsTrigger>
            {x ? <TabsTrigger value="terms" className="h-9 px-3"><BookA /> Key terms</TabsTrigger> : null}
            {x ? <TabsTrigger value="pitfalls" className="h-9 px-3"><TriangleAlert /> Common mistakes</TabsTrigger> : null}
            {x?.quiz.length ? <TabsTrigger value="quiz" className="h-9 px-3"><Target /> Quiz</TabsTrigger> : null}
            {vids.length ? <TabsTrigger value="videos" className="h-9 px-3"><PlayCircle /> Videos</TabsTrigger> : null}
          </TabsList>
          </ScrollRow>

          <TabsContent value="lessons">
            <ol className="overflow-hidden rounded-2xl border bg-card">
              {m.lessons.map((l) => {
                const ok = done.has(l.id)
                return (
                  <li key={l.id} className="border-b last:border-b-0">
                    <a href={"#" + l.id} className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/50">
                      {ok ? <CheckCircle2 className="size-5 shrink-0 text-ok" /> : <Circle className="size-5 shrink-0 text-muted-foreground/50" />}
                      <span className="w-10 shrink-0 font-mono text-sm text-muted-foreground tabular-nums">{l.n}</span>
                      <span className={cn("flex-1 font-medium", ok && "text-muted-foreground")}>{l.title}</span>
                      <span className="hidden text-sm text-muted-foreground sm:block">{l.minutes} min</span>
                      <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                    </a>
                  </li>
                )
              })}
            </ol>

            {/* At a glance: a preview of the other tabs, so the page reads as one module rather than an empty list */}
            {x?.terms.length ? (
              <div className="mt-8">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 font-semibold"><BookA className="size-4.5 text-primary" /> Key terms</h2>
                  <button type="button" onClick={() => openTab("terms")} className="text-sm font-medium text-primary hover:underline">See definitions</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {x.terms.map((t) => (
                    <button key={t.term} type="button" onClick={() => openTab("terms")} title={t.def} className="rounded-lg border bg-card px-2.5 py-1.5 text-sm font-medium transition-colors hover:border-primary/40 hover:text-primary">{t.term}</button>
                  ))}
                </div>
              </div>
            ) : null}

            {vids.length ? (
              <div className="mt-8">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 font-semibold"><PlayCircle className="size-4.5 text-primary" /> Watch</h2>
                  <button type="button" onClick={() => openTab("videos")} className="text-sm font-medium text-primary hover:underline">All {vids.length} videos</button>
                </div>
                <ScrollRow label="Videos for this module" innerClassName="gap-3 pb-1">
                  {vids.map((v) => <div key={v.url} className="w-60 shrink-0"><VideoCard v={v} stacked /></div>)}
                </ScrollRow>
              </div>
            ) : null}

            {x?.quiz.length ? (
              <div className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl border bg-gradient-to-br from-brand-soft/70 to-card p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"><Target className="size-5" /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">Check your judgment: {x.quiz.length} questions</p>
                  <p className="text-sm text-muted-foreground">{scores[m.id] !== undefined ? `Your best score is ${scores[m.id]}/${x.quiz.length}. Take it again any time.` : "Every answer comes with an explanation. Your best score is saved."}</p>
                </div>
                <Button onClick={() => openTab("quiz")} className="h-10 rounded-xl px-4">{scores[m.id] !== undefined ? "Retake the quiz" : "Take the quiz"} <ArrowRight /></Button>
              </div>
            ) : null}
          </TabsContent>

          {x ? (
            <TabsContent value="terms">
              <dl className="grid gap-3 sm:grid-cols-2">
                {x.terms.map((t) => (
                  <div key={t.term} className="rounded-xl border bg-card p-4">
                    <dt className="font-semibold">{t.term}</dt>
                    <dd className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{t.def}</dd>
                  </div>
                ))}
              </dl>
            </TabsContent>
          ) : null}

          {x ? (
            <TabsContent value="pitfalls">
              <div className="space-y-3">
                {x.pitfalls.map((p) => (
                  <div key={p.mistake} className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-2 md:gap-6">
                    <div className="flex gap-3">
                      <TriangleAlert className="mt-0.5 size-5 shrink-0 text-destructive" />
                      <div><p className="text-xs font-semibold text-destructive">Mistake</p><p className="mt-0.5 text-[15px]">{p.mistake}</p></div>
                    </div>
                    <div className="flex gap-3 border-t pt-3 md:border-t-0 md:border-l md:pt-0 md:pl-6">
                      <Lightbulb className="mt-0.5 size-5 shrink-0 text-ok" />
                      <div><p className="text-xs font-semibold text-ok">Do this instead</p><p className="mt-0.5 text-[15px] text-muted-foreground">{p.fix}</p></div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          ) : null}

          {x?.quiz.length ? (
            <TabsContent value="quiz">
              <Quiz moduleId={m.id} quiz={x.quiz} />
            </TabsContent>
          ) : null}

          {vids.length ? (
            <TabsContent value="videos">
              <div className="grid gap-3 sm:grid-cols-2">{vids.map((v) => <VideoCard key={v.url} v={v} />)}</div>
            </TabsContent>
          ) : null}
        </Tabs>

        <aside className="space-y-5">
          {x ? (
            <div className="rounded-2xl border bg-card p-5">
              <h2 className="flex items-center gap-2 font-semibold"><Target className="size-4.5 text-primary" /> What you'll be able to do</h2>
              <ul className="mt-3 space-y-2.5">
                {x.outcomes.map((o) => (
                  <li key={o} className="flex gap-2.5 text-[14.5px] leading-snug"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ok" /> {o}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {x?.docs.length ? (
            <div className="rounded-2xl border bg-card p-5">
              <h2 className="flex items-center gap-2 font-semibold"><FileText className="size-4.5 text-primary" /> Official docs</h2>
              <ul className="mt-3 space-y-1">
                {x.docs.map((doc) => (
                  <li key={doc.url}>
                    <a href={/^https:\/\//.test(doc.url) ? doc.url : "#"} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-[14.5px] hover:bg-muted">
                      {doc.title} <ExternalLink className="size-3.5 shrink-0 text-muted-foreground group-hover:text-primary" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {modLinks.length ? (
            <div className="rounded-2xl border bg-card p-5">
              <h2 className="flex items-center gap-2 font-semibold"><Link2 className="size-4.5 text-primary" /> Tools for this module</h2>
              <ul className="mt-3 space-y-1">
                {modLinks.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-[14.5px] hover:bg-muted">
                      <span className="min-w-0"><span className="block truncate">{l.label}</span><span className="mt-0.5 block"><KindBadge kind={l.kind} /></span></span>
                      <ExternalLink className="size-3.5 shrink-0 text-muted-foreground group-hover:text-primary" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            {prevM ? (
              <a href={"#" + prevM.id} className="rounded-xl border bg-card p-3 text-sm hover:border-primary/40">
                <span className="text-xs text-muted-foreground">Previous module</span>
                <span className="mt-0.5 block font-medium">{prevM.title}</span>
              </a>
            ) : <span />}
            {nextM ? (
              <a href={"#" + nextM.id} className="rounded-xl border bg-card p-3 text-right text-sm hover:border-primary/40">
                <span className="text-xs text-muted-foreground">Next module</span>
                <span className="mt-0.5 block font-medium">{nextM.title}</span>
              </a>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  )
}
