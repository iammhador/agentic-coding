import { useState } from "react"
import { motion } from "motion/react"
import { ArrowRight, BookOpen, ExternalLink, FolderTree, Play, Shuffle, Sparkles, Terminal, Trophy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { NewBadge, Ring } from "@/components/course/bits"
import { ytId } from "@/lib/utils"
import { CopyCmd } from "@/components/course/Links"
import { allVideos, courses, directory, glossary, moduleById, isNew, videoMinutes, fmtHours, resourceCount, lessons } from "@/data"
import { useDone } from "@/lib/store"

function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="rounded-xl border bg-background/70 px-3.5 py-3 backdrop-blur">
      <p className="text-xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

/** Videos: a fan of the newest thumbnails over the library's numbers. */
export function VideoHeadPanel() {
  const fresh = allVideos.filter((v) => isNew(v) && ytId(v.url)).slice(0, 3)
  const pick = fresh.length === 3 ? fresh : allVideos.filter((v) => ytId(v.url)).slice(0, 3)
  const newCount = allVideos.filter(isNew).length
  const pose = [
    { rotate: -7, x: -8, y: 18, z: 1 },
    { rotate: 0, x: 0, y: 0, z: 3 },
    { rotate: 7, x: 8, y: 18, z: 2 },
  ]
  return (
    <div>
      <div className="relative mx-auto grid h-56 max-w-md grid-cols-3 items-center">
        {pick.map((v, k) => (
          <motion.a
            key={v.url}
            href={v.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 30, rotate: 0 }}
            animate={{ opacity: 1, y: pose[k].y, rotate: pose[k].rotate, x: pose[k].x }}
            whileHover={{ y: pose[k].y - 8, scale: 1.04 }}
            transition={{ duration: 0.5, delay: 0.1 + k * 0.08, ease: [0.22, 1, 0.36, 1] }}
            style={{ zIndex: pose[k].z }}
            className="group relative -mx-6 block overflow-hidden rounded-xl border-2 border-background bg-muted shadow-[0_24px_50px_-22px_rgb(15_30_80/0.55)]"
            title={v.title}
          >
            <img src={`https://i.ytimg.com/vi/${ytId(v.url)}/mqdefault.jpg`} alt="" className="aspect-video w-full object-cover" />
            <span className="absolute inset-0 grid place-items-center bg-black/10 transition-colors group-hover:bg-black/30">
              <span className="grid size-9 place-items-center rounded-full bg-black/60 text-white backdrop-blur-sm"><Play className="size-4 fill-current" /></span>
            </span>
            {isNew(v) ? <NewBadge className="absolute top-1.5 left-1.5" /> : null}
          </motion.a>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Stat value={allVideos.length} label="videos by module" />
        <Stat value={fmtHours(videoMinutes)} label="of watching" />
        <Stat value={courses.length} label="free full courses" />
      </div>
      {newCount ? (
        <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground"><Sparkles className="size-4 text-primary" /> {newCount} added in the latest refresh</p>
      ) : null}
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
        <div className="rounded-2xl border bg-card p-5 shadow-[0_24px_50px_-30px_var(--brand)]">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-primary uppercase"><Terminal className="size-3.5" /> Start here</p>
          <p className="mt-2 font-semibold">{install.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{install.desc}</p>
          <CopyCmd cmd={install.cmd!} className="mt-3 bg-background" />
          <a href={install.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            Every install method <ExternalLink className="size-3.5" />
          </a>
        </div>
      ) : null}
      <div className="grid grid-cols-3 gap-3">
        <Stat value={resourceCount} label="checked links" />
        <Stat value={directory.length} label="categories" />
        <Stat value={cmds} label="copy-paste installs" />
      </div>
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
    <div className="rounded-2xl border bg-card p-6 shadow-[0_24px_50px_-30px_var(--brand)]">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-primary uppercase"><BookOpen className="size-3.5" /> Term spotlight</p>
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
    <div className="flex flex-wrap items-center gap-6 rounded-2xl border bg-card p-6 shadow-[0_24px_50px_-30px_var(--brand)]">
      <Ring value={d / lessons.length} size={116} stroke={10} />
      <div className="min-w-0 flex-1">
        <p className="text-3xl font-semibold tabular-nums">{d}<span className="text-lg text-muted-foreground">/{lessons.length}</span></p>
        <p className="text-muted-foreground">lessons complete</p>
        {next ? (
          <Button asChild className="mt-4 h-10 max-w-full rounded-xl px-4">
            <a href={"#" + next.id}><span className="truncate">{d ? "Continue" : "Start"}: {next.n} {next.title}</span> <ArrowRight /></a>
          </Button>
        ) : (
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-ok/15 px-3 py-1 text-sm font-medium text-ok"><Trophy className="size-4" /> Course complete</p>
        )}
      </div>
    </div>
  )
}
