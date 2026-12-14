import { motion } from "motion/react"
import { PlayCircle, GraduationCap, ExternalLink } from "lucide-react"
import { illustrations } from "@/data/gen/illustrations"
import type { Video } from "@/data"
import { cn } from "@/lib/utils"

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

export function VideoCard({ v, compact }: { v: Video; compact?: boolean }) {
  const yt = /youtube\.com|youtu\.be/.test(v.url)
  const Icon = yt ? PlayCircle : GraduationCap
  const href = /^https:\/\//.test(v.url) ? v.url : "#"
  return (
    <a
      href={href} target="_blank" rel="noopener noreferrer"
      className="group flex gap-3 rounded-xl border bg-card p-3.5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_12px_30px_-18px_var(--brand)]"
    >
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg text-white", yt ? "bg-[#e5322d]" : "bg-primary")}>
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start gap-1.5 text-[14.5px] leading-snug font-semibold">
          <span className="line-clamp-2">{v.title}</span>
          <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{[v.by, v.length, v.year].filter(Boolean).join(" · ")}</span>
        {!compact && v.why ? <span className="mt-1.5 line-clamp-3 block text-[13px] leading-relaxed text-muted-foreground">{v.why}</span> : null}
      </span>
    </a>
  )
}

export function SectionHead({ eyebrow, title, desc, className, children }: { eyebrow?: string; title: string; desc?: string; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="max-w-2xl">
        {eyebrow ? <p className="mb-2 text-sm font-medium text-primary">{eyebrow}</p> : null}
        <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</h2>
        {desc ? <p className="mt-3 text-base text-muted-foreground md:text-lg">{desc}</p> : null}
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
