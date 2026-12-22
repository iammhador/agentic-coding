import { useState } from "react"
import { m as motion } from "motion/react"
import { ArrowRight, BookOpen, ExternalLink, FolderTree, Play, Shuffle, Sparkles, Terminal, Trophy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Ring } from "@/components/course/bits"
import { ytId } from "@/lib/utils"
import { CopyCmd } from "@/components/course/Links"
import { allVideos, courses, moduleById, isNew, videoMinutes, fmtHours, lessons } from "@/data"
import { directory, glossary, resourceCount } from "@/data/extras"
import { useDone } from "@/lib/store"

/** One quiet line of numbers instead of a row of stat boxes. */
function Facts({ items }: { items: [React.ReactNode, string][] }) {
  return (
    <p className="text-sm text-muted-foreground">
      {items.map(([v, label], k) => (
        <span key={label}>
          {k ? (k === items.length - 1 ? " and " : ", ") : null}
          <span className="font-semibold text-foreground tabular-nums">{v}</span> {label}
        </span>
      ))}
      .
    </p>
  )
}

/** Videos: the newest pick, ready to play, over the library's numbers. */
export function VideoHeadPanel() {
  const v = allVideos.find((x) => isNew(x) && ytId(x.url)) ?? allVideos.find((x) => ytId(x.url))
  const newCount = allVideos.filter(isNew).length
  const m = v ? moduleById[v.moduleId] : undefined
  return (
    <div className="space-y-4">
      {v ? (
        <a href={v.url} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-2xl border bg-card">
          <span className="relative block">
            <img src={`https://i.ytimg.com/vi/${ytId(v.url)}/hqdefault.jpg`} alt="" width={480} height={270} className="aspect-video w-full bg-muted object-cover" />
            <span className="absolute inset-0 grid place-items-center bg-black/10 transition-colors group-hover:bg-black/25">
              <span className="grid size-12 place-items-center rounded-full bg-black/65 text-white"><Play className="size-5 fill-current" /></span>
            </span>
            {v.length ? <span className="absolute right-2 bottom-2 rounded-md bg-black/75 px-1.5 py-0.5 text-xs font-medium text-white">{v.length}</span> : null}
          </span>
          <span className="block p-4">
            <span className="block font-semibold group-hover:text-primary">{v.title}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{v.by}{m ? `, for module ${m.n}: ${m.title}` : ""}</span>
          </span>
        </a>
      ) : null}
      <Facts items={[[allVideos.length, "videos by module"], [fmtHours(videoMinutes), "of watching"], [courses.length, "free full courses"]]} />
      {newCount ? <p className="-mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><Sparkles className="size-4 text-primary" /> {newCount} added in the latest refresh</p> : null}
    </div>
  )
}

/** Resources: the one command everyone needs first, plus the directory's shape. */
export function ResourcesHeadPanel() {
  const install = directory.flatMap((c) => c.items).find((i) => i.kind === "install" && i.cmd)
  const cmds = directory.flatMap((c) => c.items).filter((i) => i.cmd).length
  const fresh = directory.flatMap((c) => c.items).filter(isNew).length
  return (
    <div className="space-y-3">
      {install ? (
        <div className="rounded-2xl border bg-card p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary"><Terminal className="size-4" /> Start here</p>
          <p className="mt-2 font-semibold">{install.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{install.desc}</p>
          <CopyCmd cmd={install.cmd!} className="mt-3 bg-background" />
          <a href={install.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            Every install method <ExternalLink className="size-3.5" />
          </a>
        </div>
      ) : null}
      <Facts items={[[resourceCount, "checked links"], [directory.length, "categories"], [cmds, "copy-paste installs"]]} />
      {fresh ? <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Sparkles className="size-4 text-primary" /> {fresh} added in the latest refresh</p> : null}
    </div>
  )
}

/** Glossary: one term at a time, with a shuffle. */
export function GlossaryHeadPanel() {
  const [i, setI] = useState(() => Math.floor(Math.random() * glossary.length))
  const g = glossary[i]
  const m = moduleById[g.moduleId]
  return (
    <div className="rounded-2xl border bg-card p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary"><BookOpen className="size-4" /> Term spotlight</p>
        <Button variant="outline" size="sm" className="rounded-lg" onClick={() => setI((x) => (x + 1 + Math.floor(Math.random() * (glossary.length - 1))) % glossary.length)}>
          <Shuffle /> Another
        </Button>
      </div>
      <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <p className="mt-4 text-2xl font-semibold tracking-tight">{g.term}</p>
        <p className="mt-2 line-clamp-4 text-[15px] leading-relaxed text-muted-foreground">{g.def}</p>
        <a href={"#" + m.id} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
          <m.icon className="size-4" /> Learn it in module {m.n}: {m.title} <ArrowRight className="size-3.5" />
        </a>
      </motion.div>
      <p className="mt-5 flex items-center gap-1.5 border-t pt-4 text-xs text-muted-foreground"><FolderTree className="size-3.5" /> {glossary.length} terms from {new Set(glossary.map((x) => x.moduleId)).size} modules</p>
    </div>
  )
}

/** Progress: the ring and the next step, so the header answers "where am I?". */
export function ProgressHeadPanel() {
  const { done } = useDone()
  const d = lessons.filter((l) => done.has(l.id)).length
  const next = lessons.find((l) => !done.has(l.id))
  return (
    <div className="flex flex-wrap items-center gap-6 rounded-2xl border bg-card p-6">
      <Ring value={d / lessons.length} size={116} stroke={10} />
      <div className="min-w-0 flex-1">
        <p className="text-3xl font-semibold tabular-nums">{d}<span className="text-lg text-muted-foreground">/{lessons.length}</span></p>
        <p className="text-muted-foreground">lessons complete</p>
        {next ? (
          <Button asChild className="mt-4 h-auto min-h-10 max-w-full rounded-xl px-4 py-2 text-left whitespace-normal">
            <a href={"#" + next.id}><span>{d ? "Continue" : "Start"}: {next.n} {next.title}</span> <ArrowRight /></a>
          </Button>
        ) : (
          <p className="mt-4 flex items-center gap-1.5 text-sm font-medium text-ok"><Trophy className="size-4" /> Course complete</p>
        )}
      </div>
    </div>
  )
}
