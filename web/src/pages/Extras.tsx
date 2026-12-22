import { useMemo, useRef, useState } from "react"
import { Search, PlayCircle, GraduationCap, BookA, RotateCcw, ArrowRight, Target, Trophy, BookOpen, Flame, Bookmark, NotebookPen, Sparkles, Download, Upload } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Illustration, VideoCard, CourseRow } from "@/components/course/bits"
import { modules, courses, videosFor, videoCount, moduleById, lessons, lessonById, totalMinutes, fmtHours, CHECKED, isNew } from "@/data"
import { glossary, extraFor } from "@/data/extras"
import { useDone, useQuizScores, useBookmarks, useNotes, exportData, importData } from "@/lib/store"
import { ScrollRow } from "@/components/course/ScrollRow"
import { VideoHeadPanel, GlossaryHeadPanel, ProgressHeadPanel } from "@/components/course/HeadPanels"
import { cn } from "@/lib/utils"

/** Page header: title and description on the left, an optional panel on the right (wide screens, or always with asideOnMobile). */
export function PageHead({ title, desc, children, aside, asideOnMobile }: { icon?: typeof Search; title: string; desc: string; children?: React.ReactNode; aside?: React.ReactNode; asideOnMobile?: boolean }) {
  return (
    <section className="border-b bg-muted/30">
      <div className={cn("relative mx-auto grid max-w-[1240px] items-center gap-10 px-4 py-10 md:px-6 md:py-14", aside && "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14")}>
        <div className="min-w-0">
          <h1 className="text-[2.6rem] leading-[1.02] font-bold text-balance md:text-[3.6rem]">{title}</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{desc}</p>
          {children}
        </div>
        {aside ? <div className={cn("min-w-0", !asideOnMobile && "hidden lg:block")}>{aside}</div> : null}
      </div>
    </section>
  )
}

export function VideosPage() {
  const [q, setQ] = useState("")
  const [mod, setMod] = useState("all")
  const query = q.trim().toLowerCase()
  const match = (v: { title: string; by: string; why: string }) => !query || (v.title + " " + v.by + " " + v.why).toLowerCase().includes(query)
  const groups = modules.map((m) => ({ m, vids: videosFor(m.id).filter(match) })).filter((g) => g.vids.length && (mod === "all" || mod === g.m.id))
  const cs = courses.filter(match)
  const fresh = mod === "all" && !query ? modules.flatMap((m) => videosFor(m.id)).filter(isNew).slice(0, 10) : []
  // The full library reads best as one swipeable row per module; a single module or a search shows a grid.
  const asRows = mod === "all" && !query
  const shown = groups.reduce((a, g) => a + g.vids.length, 0) + (mod === "all" || mod === "courses" ? cs.length : 0)

  return (
    <div>
      <PageHead aside={<VideoHeadPanel />} icon={PlayCircle} title="Video library" desc={`${videoCount} hand-picked talks and walkthroughs plus ${courses.length} free courses, matched to the modules. Every link was checked in ${CHECKED}. Videos open on YouTube.`}>
        <div className="relative mt-6 max-w-md">
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search videos by title, channel or topic" className="h-12 rounded-xl bg-background pl-10 text-base" aria-label="Search videos" />
        </div>
      </PageHead>
      <div className="sticky top-14 z-20 border-b bg-background/85 backdrop-blur-xl">
        <ScrollRow active={mod} label="Filter videos by module" className="mx-auto max-w-[1240px] px-4 md:px-6" innerClassName="py-3">
          {[{ id: "all", t: "All" }, { id: "courses", t: "Free courses" }, ...modules.map((m) => ({ id: m.id, t: `${m.n}. ${m.title}` }))].map((c) => (
            <button key={c.id} onClick={() => setMod(c.id)} aria-pressed={mod === c.id} className={cn("h-9 shrink-0 rounded-lg border px-3.5 text-sm font-medium transition-colors", mod === c.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}>
              {c.t}
            </button>
          ))}
        </ScrollRow>
      </div>
      <div className="mx-auto max-w-[1240px] space-y-12 px-4 py-10 md:px-6">
        {!shown ? <p className="py-10 text-center text-muted-foreground">No videos match “{q}”. Try a shorter word, or choose All to see every module.</p> : null}
        {fresh.length ? (
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-[1.35rem] font-bold"><Sparkles className="size-5 text-primary" /> Recently added</h2>
            <ScrollRow label="Recently added videos" innerClassName="gap-4 pb-1">{fresh.map((v) => <div key={"new-" + v.url} className="w-[78vw] max-w-[300px] shrink-0 sm:w-[300px]"><VideoCard v={v} /></div>)}</ScrollRow>
          </section>
        ) : null}
        {(mod === "all" || mod === "courses") && cs.length ? (
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-[1.35rem] font-bold"><GraduationCap className="size-5 text-primary" /> Free full courses</h2>
            <div className="grid gap-x-10 gap-y-2 md:grid-cols-2">{cs.map((v) => <CourseRow key={v.url} v={v} />)}</div>
          </section>
        ) : null}
        {mod !== "courses" &&
          groups.map(({ m, vids }) => (
            <section key={m.id}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-[1.35rem] font-bold"><m.icon className="size-5 text-primary" /> Module {m.n}: {m.title} <span className="text-sm font-normal text-muted-foreground tabular-nums">{vids.length}</span></h2>
                <a href={"#" + m.id} className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">Open module <ArrowRight className="size-3.5" /></a>
              </div>
              {asRows ? (
                <ScrollRow label={`Videos for module ${m.n}`} innerClassName="gap-4 pb-1">{vids.map((v) => <div key={v.url} className="w-[78vw] max-w-[300px] shrink-0 sm:w-[300px]"><VideoCard v={v} /></div>)}</ScrollRow>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{vids.map((v) => <VideoCard key={v.url} v={v} />)}</div>
              )}
            </section>
          ))}
        <p className="text-sm text-muted-foreground">Titles and channels are shown exactly as they appear on the video site. If a video disappears or looks out of date, the lessons and the official docs take priority.</p>
      </div>
    </div>
  )
}

export function GlossaryPage() {
  const [q, setQ] = useState("")
  const query = q.trim().toLowerCase()
  const list = glossary.filter((g) => !query || (g.term + " " + g.def).toLowerCase().includes(query))
  const groups = useMemo(() => {
    const out: Record<string, typeof list> = {}
    list.forEach((g) => {
      const c = /[a-z]/i.test(g.term[0]) ? g.term[0].toUpperCase() : "#"
      ;(out[c] ??= []).push(g)
    })
    return Object.entries(out).sort(([a], [b]) => (a === "#" ? -1 : b === "#" ? 1 : a.localeCompare(b)))
  }, [list])

  return (
    <div>
      <PageHead aside={<GlossaryHeadPanel />} icon={BookA} title="Glossary" desc={`${glossary.length} key terms from across the course, in plain language. Each one links to the module that teaches it.`}>
        <div className="relative mt-6 max-w-md">
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search terms and definitions" className="h-12 rounded-xl bg-background pl-10 text-base" aria-label="Search the glossary" />
        </div>
      </PageHead>
      <div className="sticky top-14 z-20 border-b bg-background/85 backdrop-blur-xl">
        <ScrollRow label="Jump to letter" className="mx-auto max-w-[1240px] px-4 md:px-6" innerClassName="gap-1 py-2.5">
          {["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((c) => {
            const has = groups.some(([g]) => g === c)
            return (
              <button key={c} disabled={!has} onClick={() => document.getElementById("g-" + c)?.scrollIntoView({ behavior: "smooth" })} className="grid size-9 shrink-0 place-items-center rounded-lg text-sm font-semibold hover:bg-muted disabled:pointer-events-none disabled:text-muted-foreground/40">
                {c}
              </button>
            )
          })}
        </ScrollRow>
      </div>
      <div className="mx-auto max-w-[1240px] px-4 py-10 md:px-6">
        {!list.length ? (
          <div className="py-10 text-center text-muted-foreground"><Illustration id="empty" className="mx-auto mb-4 h-32" />No terms match “{q}”. Try a shorter word, or search the whole course with Ctrl K.</div>
        ) : null}
        <div className="space-y-10">
          {groups.map(([c, items]) => (
            <section key={c} id={"g-" + c} className="scroll-mt-32">
              <div className="grid gap-x-10 md:grid-cols-[4rem_minmax(0,1fr)]">
                <h2 className="mb-2 text-3xl font-bold text-primary md:sticky md:top-32 md:self-start">{c}</h2>
                <dl className="divide-y border-t">
                  {items.map((g) => {
                    const m = moduleById[g.moduleId]
                    const code = /^[-/.$@`]/.test(g.term)
                    return (
                      <div key={g.term + g.moduleId} className="grid gap-x-8 gap-y-1 py-4 md:grid-cols-[14rem_minmax(0,1fr)]">
                        <dt className={cn("font-semibold", code && "font-mono text-[15px]")}>{g.term}</dt>
                        <dd>
                          <p className="max-w-[68ch] text-[15px] leading-relaxed text-muted-foreground">{g.def}</p>
                          <a href={"#" + m.id} className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"><m.icon className="size-3.5" /> Module {m.n}: {m.title}</a>
                        </dd>
                      </div>
                    )
                  })}
                </dl>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ProgressPage() {
  const { done, reset } = useDone()
  const { scores } = useQuizScores()
  const d = lessons.filter((l) => done.has(l.id))
  const minutesDone = d.reduce((a, l) => a + l.minutes, 0)
  const quizzes = modules.filter((m) => scores[m.id] !== undefined)
  const modsDone = modules.filter((m) => m.lessons.every((l) => done.has(l.id))).length
  const { bookmarks, toggle: unmark } = useBookmarks()
  const { notes } = useNotes()
  const marked = lessons.filter((l) => bookmarks.includes(l.id))
  const noted = Object.entries(notes).filter(([id]) => lessonById[id]).sort(([, a], [, b]) => b.updated - a.updated)
  const fresh = !d.length && !quizzes.length && !marked.length && !noted.length
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState("")
  const download = () => {
    const url = URL.createObjectURL(new Blob([exportData()], { type: "application/json" }))
    const a = document.createElement("a")
    a.href = url
    a.download = `agentic-coding-progress-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMsg("Progress file downloaded.")
  }
  const upload = async (f?: File) => {
    if (!f) return
    try {
      const n = importData(await f.text())
      setMsg(`Restored ${n} saved items. Reloading…`)
      setTimeout(() => location.reload(), 700)
    } catch {
      setMsg("That file isn't a progress export from this site, so nothing was changed.")
    }
  }

  return (
    <div>
      <PageHead aside={<ProgressHeadPanel />} asideOnMobile icon={Trophy} title="My progress" desc="Lessons, quiz scores, bookmarks and notes, all in one place. Everything here is saved in this browser only, so it won't follow you to another device." />
      <div className="mx-auto max-w-[1240px] px-4 py-10 md:px-6">
        {fresh ? (
          <div className="max-w-2xl rounded-2xl border bg-card p-6 md:p-8">
            <h2 className="text-[1.5rem] font-bold">Nothing here yet</h2>
            <p className="mt-2 text-muted-foreground">Mark a lesson complete, take a module quiz, bookmark a lesson or write a note, and it shows up on this page. Start with the first lesson, or pick the path that fits what you already know.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="h-11 rounded-xl px-5"><a href="#m1-1">Start lesson 1.1 <ArrowRight /></a></Button>
              <Button asChild variant="outline" className="h-11 rounded-xl px-5"><a href="#paths">Choose a path</a></Button>
            </div>
            <p className="mt-6 border-t pt-4 text-sm text-muted-foreground">
              Moving from another browser?{" "}
              <button type="button" onClick={() => fileRef.current?.click()} className="font-medium text-primary hover:underline">Import a progress file</button>
            </p>
          </div>
        ) : (
        <>
        <div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              [BookOpen, `${modsDone}/${modules.length}`, "modules finished"],
              [Flame, fmtHours(minutesDone), `of ${fmtHours(totalMinutes)} studied`],
              [Target, `${quizzes.length}/${modules.length}`, "quizzes taken"],
              [Trophy, quizzes.length ? `${Math.round((quizzes.reduce((a, m) => a + scores[m.id] / (extraFor(m.id)?.quiz.length || 5), 0) / quizzes.length) * 100)}%` : "–", "average best score"],
            ].map(([Icon, v, l]) => {
              const I = Icon as typeof BookOpen
              return (
                <div key={String(l)} className="rounded-2xl border bg-card p-5">
                  <I className="size-5 text-primary" />
                  <p className="mt-3 text-2xl font-semibold tabular-nums">{String(v)}</p>
                  <p className="text-sm text-muted-foreground">{String(l)}</p>
                </div>
              )
            })}
          </div>
        </div>

        <h2 className="mt-12 mb-4 text-[1.35rem] font-bold">By module</h2>
        <div className="overflow-hidden rounded-2xl border bg-card">
          {modules.map((m) => {
            const md = m.lessons.filter((l) => done.has(l.id)).length
            const qn = extraFor(m.id)?.quiz.length ?? 0
            return (
              <a key={m.id} href={"#" + m.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-5 py-4 last:border-b-0 hover:bg-muted/40">
                <m.icon className="size-5 shrink-0 text-primary" />
                <span className="min-w-40 flex-1 font-medium">{m.n}. {m.title}</span>
                <span className="flex w-full items-center gap-3 sm:w-64">
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: (md / m.lessons.length) * 100 + "%" }} /></span>
                  <span className="w-10 text-right text-sm tabular-nums text-muted-foreground">{md}/{m.lessons.length}</span>
                </span>
                <span className="w-24 text-right text-sm font-medium tabular-nums">{scores[m.id] !== undefined ? `Quiz ${scores[m.id]}/${qn}` : ""}</span>
              </a>
            )
          })}
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-[1.35rem] font-bold"><Bookmark className="size-5 text-primary" /> Bookmarks</h2>
            {marked.length ? (
              <ul className="overflow-hidden rounded-2xl border bg-card">
                {marked.map((l) => (
                  <li key={l.id} className="flex items-center gap-3 border-b px-5 py-3.5 last:border-b-0">
                    <a href={"#" + l.id} className="min-w-0 flex-1 hover:text-primary">
                      <span className="mr-2 font-mono text-sm text-muted-foreground tabular-nums">{l.n}</span>
                      <span className="font-medium">{l.title}</span>
                      <span className="block text-xs text-muted-foreground">{moduleById[l.moduleId].title}</span>
                    </a>
                    <button type="button" onClick={() => unmark(l.id)} className="grid size-8 shrink-0 place-items-center rounded-lg text-primary hover:bg-muted" aria-label={`Remove bookmark: ${l.title}`}>
                      <Bookmark className="size-4 fill-current" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">No bookmarks yet. Use the Bookmark button under any lesson title to save it here.</p>
            )}
          </section>
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-[1.35rem] font-bold"><NotebookPen className="size-5 text-primary" /> My notes</h2>
            {noted.length ? (
              <ul className="space-y-3">
                {noted.map(([id, n]) => {
                  const l = lessonById[id]
                  return (
                    <li key={id}>
                      <a href={"#" + id} className="block rounded-2xl border bg-card p-4 transition-colors hover:border-primary/40">
                        <span className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-medium"><span className="mr-2 font-mono text-sm text-muted-foreground tabular-nums">{l.n}</span>{l.title}</span>
                          <span className="text-xs text-muted-foreground">{new Date(n.updated).toLocaleDateString(undefined, { dateStyle: "medium" })}</span>
                        </span>
                        <span className="mt-1.5 line-clamp-3 block text-sm whitespace-pre-line text-muted-foreground">{n.text}</span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">No notes yet. Every lesson has a My notes box near the end; what you write there shows up here.</p>
            )}
          </section>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3 border-t pt-6">
          <Button variant="outline" className="h-10 rounded-xl px-4" onClick={download}><Download /> Export progress</Button>
          <Button variant="outline" className="h-10 rounded-xl px-4" onClick={() => fileRef.current?.click()}><Upload /> Import</Button>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" className="h-10 rounded-xl px-4 text-muted-foreground"><RotateCcw /> Reset progress</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reset all progress?</DialogTitle>
              <DialogDescription>This clears your completed lessons and quiz scores in this browser. Your bookmarks and notes are kept. It can't be undone.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <DialogClose asChild><Button variant="destructive" onClick={() => { reset(); setMsg("Progress reset. Bookmarks and notes are kept.") }}>Reset progress</Button></DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">The export is a small JSON file with your progress, quiz scores, bookmarks and notes. Import it in another browser to carry on there.</p>
        </>
        )}
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
        <p role="status" className="mt-3 text-sm font-medium">{msg}</p>
      </div>
    </div>
  )
}
