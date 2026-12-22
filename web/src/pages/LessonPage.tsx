import { useCallback, useEffect, useState } from "react"
import { m as motion, AnimatePresence, useScroll, useSpring } from "motion/react"
import { ArrowLeft, ArrowRight, Check, Clock, PlayCircle, Target, ListTree, Link2, ExternalLink, PanelLeftClose, PanelLeftOpen, Terminal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Outline } from "@/components/course/Outline"
import { LessonBody, type Heading } from "@/components/course/LessonBody"
import { VideoCard } from "@/components/course/bits"
import { lessons, moduleById, videosFor, fmtHours, type Lesson } from "@/data"
import { extraFor, linksFor } from "@/data/extras"
import { LessonLinks } from "@/components/course/Links"
import { BookmarkButton, LessonNotes } from "@/components/course/LessonNotes"
import { useDone, go, useOutlineHidden } from "@/lib/store"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

function useActiveHeading(heads: Heading[]) {
  const [active, setActive] = useState("")
  useEffect(() => {
    if (!heads.length) return
    const els = heads.map((h) => document.getElementById(h.id)).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: "-80px 0px -65% 0px" },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [heads])
  return active
}

export function LessonPage({ lesson }: { lesson: Lesson | { id: "cheatsheet"; title: string; minutes: number; practice: number; moduleId: ""; index: -1; n: "" } }) {
  const isCheat = lesson.id === "cheatsheet"
  const m = isCheat ? undefined : moduleById[lesson.moduleId]
  const i = isCheat ? -1 : lesson.index
  const prev = i > 0 ? lessons[i - 1] : undefined
  const next = i >= 0 ? lessons[i + 1] : undefined
  const { done, toggle } = useDone()
  const outline = useOutlineHidden()
  const isDone = done.has(lesson.id)
  const [heads, setHeads] = useState<Heading[]>([])
  const onHeadings = useCallback((h: Heading[]) => setHeads(h), [])
  const active = useActiveHeading(heads)
  const vids = m ? videosFor(m.id) : []
  const lastInModule = m && m.lessons[m.lessons.length - 1].id === lesson.id
  const hasQuiz = m && (extraFor(m.id)?.quiz.length ?? 0) > 0

  const { scrollYProgress } = useScroll()
  const bar = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })

  useEffect(() => {
    setHeads([])
  }, [lesson.id])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || /input|textarea|select/i.test(t?.tagName ?? "") || t?.isContentEditable || t?.closest?.("pre,.codewrap,.figscroll,.tw,[role=tablist],[role=radiogroup]") || document.querySelector("[role=dialog]")) return
      if (e.key === "ArrowRight" && next) go(next.id)
      if (e.key === "ArrowLeft" && prev) go(prev.id)
    }
    window.addEventListener("keydown", k)
    return () => window.removeEventListener("keydown", k)
  }, [next, prev])

  const complete = () => {
    const was = isDone
    toggle(lesson.id)
    if (!was && next) setTimeout(() => go(next.id), 650)
  }

  return (
    <div className={cn("mx-auto grid max-w-[1440px]", outline.hidden ? "xl:grid-cols-[minmax(0,1fr)_300px]" : "lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_300px]")}>
      <motion.div className="fixed inset-x-0 top-14 z-30 h-0.5 origin-left bg-primary" style={{ scaleX: bar }} aria-hidden="true" />
      {!outline.hidden ? (
        <aside className="scroll-quiet sticky top-14 hidden h-[calc(100vh-3.5rem)] overflow-y-auto border-r p-4 lg:block">
          <Outline />
        </aside>
      ) : null}

      <article className="min-w-0 px-4 pt-8 pb-20 md:px-10 md:pt-12">
        <div className="mx-auto max-w-[740px]">
          <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={outline.toggle}
                className="-ml-2 hidden size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:grid"
                aria-label={outline.hidden ? "Show course outline" : "Hide course outline"}
                aria-pressed={!outline.hidden}
              >
                {outline.hidden ? <PanelLeftOpen className="size-4.5" /> : <PanelLeftClose className="size-4.5" />}
              </button>
            </TooltipTrigger>
            <TooltipContent>{outline.hidden ? "Show course outline" : "Hide course outline for focused reading"}</TooltipContent>
          </Tooltip>
          <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground" aria-label="Breadcrumb">
            {m ? (
              <>
                <a href={"#" + m.id} className="flex items-center gap-1.5 hover:text-foreground"><m.icon className="size-3.5 text-primary" /> Module {m.n}: {m.title}</a>
                <span>/</span>
                <span>Lesson {lesson.n}</span>
              </>
            ) : (
              <span>Appendix</span>
            )}
          </nav>
          </div>
          <h1 className="mt-3 text-[2.15rem] leading-[1.06] font-bold text-balance md:text-[2.9rem] md:leading-[1.04]">{lesson.title}</h1>
          <div className="mt-4 mb-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><Clock className="size-4" /> {lesson.minutes} min read</span>
            {lesson.practice ? <span className="flex items-center gap-1.5"><Terminal className="size-4" /> About {fmtHours(lesson.practice)} hands-on</span> : null}
            {!isCheat ? <BookmarkButton id={lesson.id} /> : null}
            {isDone ? <span className="flex items-center gap-1.5 text-ok"><Check className="size-4" /> Completed</span> : null}
          </div>

          <LessonBody id={lesson.id} onHeadings={onHeadings} />

          {!isCheat ? <LessonLinks links={linksFor(lesson.id)} /> : null}

          {!isCheat ? <LessonNotes key={lesson.id} id={lesson.id} /> : null}

          {!isCheat ? (
            <div className="mt-12 flex flex-col items-center gap-3 rounded-2xl border bg-card p-6 text-center">
              <p className="font-medium">{isDone ? "Nice work. This lesson is complete." : "Finished the lesson and the exercise?"}</p>
              <Button onClick={complete} variant={isDone ? "outline" : "default"} className={cn("h-12 min-w-56 rounded-xl px-6 text-[15px]", !isDone && "shadow-[0_14px_30px_-14px_var(--brand)]")}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={String(isDone)} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} className="flex items-center gap-2">
                    <Check className={cn("size-5", isDone && "text-ok")} />
                    {isDone ? "Completed" : next ? "Mark complete and continue" : "Mark complete"}
                  </motion.span>
                </AnimatePresence>
              </Button>
              {lastInModule && hasQuiz ? (
                <a href={"#" + m!.id} className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"><Target className="size-4" /> End of module: take the quiz</a>
              ) : null}
            </div>
          ) : null}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {prev ? (
              <a href={"#" + prev.id} aria-keyshortcuts="ArrowLeft" title="Previous lesson (←)" className="group rounded-xl border bg-card p-4 transition-colors hover:border-primary/40">
                <span className="flex items-center gap-1 text-xs text-muted-foreground"><ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" /> Previous</span>
                <span className="mt-1 block font-medium">{prev.title}</span>
              </a>
            ) : <span className="hidden sm:block" />}
            {next ? (
              <a href={"#" + next.id} aria-keyshortcuts="ArrowRight" title="Next lesson (→)" className="group rounded-xl border bg-card p-4 text-right transition-colors hover:border-primary/40">
                <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                  {m && next.moduleId !== m.id ? <span className="font-medium text-primary">New module · {moduleById[next.moduleId].title}</span> : "Next"}
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1 block font-medium">{next.title}</span>
              </a>
            ) : isCheat ? null : (
              <a href="#progress" className="rounded-xl border bg-card p-4 text-right hover:border-primary/40">
                <span className="text-xs text-muted-foreground">You reached the end</span>
                <span className="mt-1 block font-medium">See your progress</span>
              </a>
            )}
          </div>

          {vids.length ? (
            <section className="mt-10 xl:hidden">
              <h2 className="mb-3 flex items-center gap-2 font-semibold"><PlayCircle className="size-4.5 text-primary" /> Watch: {m!.title}</h2>
              <div className="grid gap-3 sm:grid-cols-2">{vids.map((v) => <VideoCard key={v.url} v={v} compact />)}</div>
            </section>
          ) : null}
        </div>
      </article>

      <aside className="scroll-quiet sticky top-14 hidden h-[calc(100vh-3.5rem)] overflow-y-auto border-l px-5 py-10 xl:block">
        {heads.length > 1 ? (
          <div>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><ListTree className="size-4 text-primary" /> On this page</h2>
            <ul className="space-y-0.5 border-l">
              {heads.map((h) => (
                <li key={h.id}>
                  <button
                    onClick={() => document.getElementById(h.id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
                    className={cn(
                      "-ml-px block w-full border-l-2 border-transparent py-1.5 pl-3 text-left text-[13.5px] leading-snug text-muted-foreground transition-colors hover:text-foreground",
                      active === h.id && "border-primary font-medium text-primary",
                    )}
                  >
                    {h.text}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {!isCheat && linksFor(lesson.id).length ? (
          <div className="mt-8">
            <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Link2 className="size-4 text-primary" /> Tools and links</h2>
            <ul className="space-y-0.5">
              {linksFor(lesson.id).map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[13px] text-muted-foreground hover:bg-muted hover:text-foreground">
                    <span className="truncate">{l.label}</span>
                    <ExternalLink className="size-3.5 shrink-0 opacity-60 group-hover:text-primary group-hover:opacity-100" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {vids.length ? (
          <div className="mt-8">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><PlayCircle className="size-4 text-primary" /> Watch: {m!.title}</h2>
            <div className="space-y-3">{vids.slice(0, 3).map((v) => <VideoCard key={v.url} v={v} stacked />)}</div>
            <a href={"#" + m!.id} className="mt-3 block text-sm font-medium text-primary hover:underline">
              {vids.length > 3 ? `All ${vids.length} videos for this module` : "Open the module"}
            </a>
          </div>
        ) : null}
      </aside>
    </div>
  )
}
