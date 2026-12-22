import { useState } from "react"
import { m as motion } from "motion/react"
import { PlayCircle, GraduationCap, ExternalLink, Play } from "lucide-react"
import { illustrations } from "@/data/gen/illustrations"
import { isNew, type Video } from "@/data"
import { cn, ytId } from "@/lib/utils"

/* Module spot illustration. Markup is our own build-time data, not user input. */
export function Illustration({ id, className }: { id: string; className?: string }) {
  const art = illustrations[id] ?? illustrations.empty
  if (!art) return <div className={cn("rounded-xl bg-brand-soft", className)} />
  return <svg viewBox="0 0 240 160" aria-hidden="true" className={className} dangerouslySetInnerHTML={{ __html: art }} />
}

export function Ring({ value, size = 44, stroke = 4, className, label }: { value: number; size?: number; stroke?: number; className?: string; label?: string }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className={cn("relative grid place-items-center", className)} style={{ width: size, height: size }} role="img" aria-label={label ?? `${Math.round(value * 100)}% complete`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--brand)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value) }} transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </svg>
      <span className="absolute font-semibold tabular-nums" style={{ fontSize: Math.max(11, size * 0.2) }}>{Math.round(value * 100)}%</span>
    </div>
  )
}


/** "New" marker: plain amber text, or a small solid label when it sits on top of a thumbnail. */
export function NewBadge({ className, overlay }: { className?: string; overlay?: boolean }) {
  return overlay ? (
    <span className={cn("rounded-[5px] bg-warm px-1.5 py-0.5 text-[11px] font-semibold text-[oklch(0.25_0.05_60)]", className)}>New</span>
  ) : (
    <span className={cn("text-[12px] font-semibold text-[oklch(0.55_0.15_60)] dark:text-warm", className)}>New</span>
  )
}

/** Video thumbnail with a play mark and the length; falls back to an icon tile when there is no YouTube image. */
function Thumb({ v, compact }: { v: Video; compact?: boolean }) {
  const id = ytId(v.url)
  const [failed, setFailed] = useState(false)
  const Icon = id ? PlayCircle : GraduationCap
  return (
    <span className={cn("relative block shrink-0 overflow-hidden bg-muted", compact ? "aspect-video w-28 rounded-lg" : id ? "aspect-video w-full" : "h-24 w-full")}>
      {id && !failed ? (
        <img
          src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`}
          alt=""
          loading="lazy"
          decoding="async"
          width={320}
          height={180}
          onError={() => setFailed(true)}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      ) : (
        <span className={cn("grid size-full place-items-center text-white", id ? "bg-gradient-to-br from-[#e5322d] to-[#a11d1a]" : "bg-gradient-to-br from-primary to-[color-mix(in_oklab,var(--brand)_60%,#7c3aed)]")}>
          <Icon className={compact ? "size-6" : "size-9"} />
        </span>
      )}
      {id && !failed ? (
        <span className="absolute inset-0 grid place-items-center bg-black/0 transition-colors group-hover:bg-black/25">
          <span className={cn("grid place-items-center rounded-full bg-black/65 text-white opacity-0 transition-opacity group-hover:opacity-100", compact ? "size-8" : "size-12")}>
            <Play className={cn("fill-current", compact ? "size-3.5" : "size-5")} />
          </span>
        </span>
      ) : null}
      {v.length ? <span className="absolute right-1.5 bottom-1.5 rounded bg-black/75 px-1.5 py-px text-[11px] font-medium text-white tabular-nums">{v.length}</span> : null}
      {isNew(v) && !compact ? <NewBadge overlay className="absolute top-2 left-2" /> : null}
    </span>
  )
}

export function VideoCard({ v, compact, stacked }: { v: Video; compact?: boolean; stacked?: boolean }) {
  const href = /^https:\/\//.test(v.url) ? v.url : "#"
  const meta = [v.by, v.year].filter(Boolean).join(" · ")
  if (stacked)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-xl border bg-card transition-colors hover:border-primary/40">
        <Thumb v={v} />
        <span className="block p-3">
          <span className="line-clamp-2 text-[13.5px] leading-snug font-semibold">{v.title}</span>
          <span className="mt-1 block truncate text-xs text-muted-foreground">{meta}</span>
        </span>
      </a>
    )
  if (compact)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="group flex gap-3 rounded-xl border bg-card p-2.5 transition-colors hover:border-primary/40">
        <Thumb v={v} compact />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-3 text-[13.5px] leading-snug font-semibold">{v.title}</span>
          <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">{isNew(v) ? <NewBadge /> : null}<span className="truncate">{meta}</span></span>
        </span>
      </a>
    )
  return (
    <a
      href={href} target="_blank" rel="noopener noreferrer"
      className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-[border-color,box-shadow] hover:border-primary/35 hover:shadow-lift"
    >
      <Thumb v={v} />
      <span className="flex flex-1 flex-col p-4">
        <span className="flex items-start gap-1.5 text-[15px] leading-snug font-semibold">
          <span className="line-clamp-2">{v.title}</span>
          <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </span>
        <span className="mt-1 block text-xs text-muted-foreground">{meta}</span>
        {v.why ? <span className="mt-2 line-clamp-3 block text-[13px] leading-relaxed text-muted-foreground">{v.why}</span> : null}
      </span>
    </a>
  )
}

/** A free course as a quiet list row: who made it, what it is, how long. */
export function CourseRow({ v }: { v: Video }) {
  const href = /^https:\/\//.test(v.url) ? v.url : "#"
  const initials = v.by.split(/[\s.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase()
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="group flex gap-4 rounded-xl p-3 -mx-3 transition-colors hover:bg-card hover:shadow-lift">
      <span className="grid size-12 shrink-0 place-items-center rounded-xl border bg-brand-soft font-display text-[15px] font-bold tracking-tight text-primary">{initials}</span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold leading-snug group-hover:text-primary">{v.title}</span>
          {isNew(v) ? <NewBadge /> : null}
        </span>
        <span className="mt-0.5 block text-sm text-muted-foreground">{[v.by, v.length].filter(Boolean).join(", ")}</span>
        {v.why ? <span className="mt-1.5 line-clamp-2 block text-[14px] leading-relaxed text-muted-foreground">{v.why}</span> : null}
      </span>
      <ExternalLink className="mt-1 size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
    </a>
  )
}

export function SectionHead({ title, desc, className, children }: { title: string; desc?: string; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-10 gap-y-5", className)}>
      <div className="max-w-2xl">
        <h2 className="text-[2rem] leading-[1.08] font-bold text-balance md:text-[2.75rem]">{title}</h2>
        {desc ? <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">{desc}</p> : null}
      </div>
      {children}
    </div>
  )
}

export const fade = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
}
