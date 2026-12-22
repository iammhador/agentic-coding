import { useState } from "react"
import { Download, BookOpen, FolderGit2, Sparkles, Plug, Wrench, GraduationCap, ExternalLink, Copy, Check, Link2 } from "lucide-react"
import { isNew, type LessonLink, type ResourceKind } from "@/data"
import { NewBadge } from "@/components/course/bits"
import { cn } from "@/lib/utils"

export const kindMeta: Record<ResourceKind, { icon: typeof Download; label: string; cls: string }> = {
  install: { icon: Download, label: "Install", cls: "bg-ok/15 text-ok" },
  docs: { icon: BookOpen, label: "Docs", cls: "bg-brand-soft text-primary" },
  repo: { icon: FolderGit2, label: "Repo", cls: "bg-muted text-foreground" },
  skill: { icon: Sparkles, label: "Skill", cls: "bg-warm/20 text-[color-mix(in_oklab,var(--warm)_60%,var(--foreground))]" },
  mcp: { icon: Plug, label: "MCP", cls: "bg-brand-soft text-primary" },
  tool: { icon: Wrench, label: "Tool", cls: "bg-muted text-foreground" },
  course: { icon: GraduationCap, label: "Course", cls: "bg-ok/15 text-ok" },
}

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "")
  } catch {
    return ""
  }
}

export function KindBadge({ kind }: { kind: ResourceKind }) {
  const k = kindMeta[kind] ?? kindMeta.docs
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold", k.cls)}><k.icon className="size-3" /> {k.label}</span>
}

export function CopyCmd({ cmd, className }: { cmd: string; className?: string }) {
  const [ok, setOk] = useState(false)
  return (
    <div className={cn("group/cmd flex items-start gap-2 rounded-lg border bg-muted/50 py-1.5 pr-1.5 pl-3 font-mono text-[12.5px]", className)}>
      <div className="min-w-0 flex-1 py-1">
        {cmd.split("\n").map((line, k) => (
          <div key={k} className="flex gap-2"><span className="text-primary select-none">$</span><code className="min-w-0 [overflow-wrap:anywhere]">{line}</code></div>
        ))}
      </div>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(cmd)
            setOk(true)
            setTimeout(() => setOk(false), 1500)
          } catch {
            /* clipboard blocked: the text stays selectable */
          }
        }}
        className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
        aria-label={ok ? "Copied" : "Copy command"}
      >
        {ok ? <Check className="size-3.5 text-ok" /> : <Copy className="size-3.5" />}
      </button>
    </div>
  )
}

/** One external link as a button-like card: opens in a new tab. */
export function LinkCard({ l }: { l: LessonLink }) {
  const k = kindMeta[l.kind] ?? kindMeta.docs
  return (
    <a
      href={l.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-3 rounded-xl border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_14px_30px_-20px_var(--brand)]"
    >
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", k.cls)}><k.icon className="size-4" /></span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5"><span className="truncate text-sm font-semibold">{l.label}</span>{isNew(l) ? <NewBadge className="shrink-0" /> : null}</span>
        <span className="line-clamp-2 text-xs text-muted-foreground">{l.note || host(l.url)}</span>
      </span>
      <span className="flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-semibold text-primary-foreground transition-transform group-hover:translate-x-0.5">
        {l.kind === "install" ? "Install" : "Open"} <ExternalLink className="size-3" />
      </span>
    </a>
  )
}

export function LessonLinks({ links }: { links: LessonLink[] }) {
  if (!links.length) return null
  return (
    <section className="mt-12 rounded-2xl border bg-gradient-to-br from-brand-soft/60 to-transparent p-5" aria-labelledby="tools-links">
      <h2 id="tools-links" className="flex items-center gap-2 text-base font-semibold"><Link2 className="size-4.5 text-primary" /> Tools and links for this lesson</h2>
      <p className="mt-1 text-sm text-muted-foreground">Direct links to everything this lesson installs or references. They open in a new tab.</p>
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">{links.map((l) => <LinkCard key={l.url + l.label} l={l} />)}</div>
      <a href="#resources" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">Browse all tools and links</a>
    </section>
  )
}
