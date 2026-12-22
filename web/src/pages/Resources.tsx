import { useEffect, useMemo, useState } from "react"
import { Link2, Search, ExternalLink, ShieldCheck } from "lucide-react"
import { Input } from "@/components/ui/input"
import { PageHead } from "@/pages/Extras"
import { KindBadge, CopyCmd, kindMeta } from "@/components/course/Links"
import { lessons, moduleById, CHECKED, isNew, type ResourceKind } from "@/data"
import { directory, resourceCount, linksFor } from "@/data/extras"
import { NewBadge } from "@/components/course/bits"
import { ResourcesHeadPanel } from "@/components/course/HeadPanels"
import { ScrollRow } from "@/components/course/ScrollRow"
import { cn } from "@/lib/utils"

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")

export function ResourcesPage() {
  const [q, setQ] = useState("")
  const [kind, setKind] = useState<ResourceKind | "all">("all")
  const query = q.trim().toLowerCase()

  const cats = useMemo(
    () =>
      directory
        .map((c) => ({
          ...c,
          items: c.items.filter((i) => (kind === "all" || i.kind === kind) && (!query || `${i.name} ${i.desc} ${i.cmd ?? ""} ${c.category}`.toLowerCase().includes(query))),
        }))
        .filter((c) => c.items.length),
    [query, kind],
  )
  const kinds = useMemo(() => [...new Set(directory.flatMap((c) => c.items.map((i) => i.kind)))], [])
  const byLesson = useMemo(() => lessons.map((l) => ({ l, links: linksFor(l.id) })).filter((x) => x.links.length), [])
  const shown = cats.reduce((a, c) => a + c.items.length, 0)
  const [current, setCurrent] = useState("")
  useEffect(() => {
    const els = cats.map((c) => document.getElementById("cat-" + slug(c.category))).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(
      (es) => {
        const hit = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (hit) setCurrent(hit.target.id)
      },
      { rootMargin: "-140px 0px -60% 0px" },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [cats])

  return (
    <div>
      <PageHead aside={<ResourcesHeadPanel />} icon={Link2} title="Tools and links" desc={`${resourceCount} direct links to everything the course installs or references: Claude Code itself, official docs, skills, plugins, MCP servers and the tools used in the exercises. Every link was checked in ${CHECKED}.`}>
        <div className="relative mt-6 max-w-md">
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools, skills, MCP servers…" className="h-12 rounded-xl bg-background pl-10 text-base" aria-label="Search tools and links" />
        </div>
        <p className="mt-4 flex max-w-2xl items-start gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" />
          Third-party skills, plugins and MCP servers run with your permissions. Read what one does before you install it, and prefer official sources.
        </p>
      </PageHead>

      <div className="sticky top-14 z-20 border-b bg-background/85 backdrop-blur-xl">
        <ScrollRow active={kind} label="Filter by kind" className="mx-auto max-w-[1240px] px-4 md:px-6" innerClassName="py-3">
          {(["all", ...kinds] as const).map((k) => {
            const meta = k === "all" ? null : kindMeta[k]
            return (
              <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={cn("flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium transition-colors", kind === k ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}>
                {meta ? <meta.icon className="size-3.5" /> : null}
                {meta ? meta.label : "All"}
              </button>
            )
          })}
        </ScrollRow>
      </div>

      <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-10 md:px-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="hidden lg:block" aria-label="Categories">
          <div className="sticky top-32 space-y-1">
            <p className="mb-2 px-2.5 text-sm font-semibold">Categories</p>
            {cats.map((c) => (
              <a key={c.category} href={"#resources"} onClick={(e) => { e.preventDefault(); document.getElementById("cat-" + slug(c.category))?.scrollIntoView({ behavior: "smooth", block: "start" }) }} aria-current={current === "cat-" + slug(c.category) ? "true" : undefined} className={cn("flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", current === "cat-" + slug(c.category) && "bg-muted font-medium text-foreground")}>
                {c.category} <span className="text-xs tabular-nums">{c.items.length}</span>
              </a>
            ))}
            {byLesson.length && kind === "all" && !query ? (
              <a href={"#resources"} onClick={(e) => { e.preventDefault(); document.getElementById("by-lesson")?.scrollIntoView({ behavior: "smooth", block: "start" }) }} className="mt-3 flex rounded-lg px-2.5 py-1.5 text-sm font-medium text-primary hover:bg-muted">By lesson</a>
            ) : null}
          </div>
        </nav>

        <div className="min-w-0 space-y-12">
          {!shown ? <p className="py-10 text-center text-muted-foreground">No links match “{q}”. Try a tool name such as Playwright, or pick All above.</p> : null}
          {cats.map((c) => (
            <section key={c.category} id={"cat-" + slug(c.category)} className="scroll-mt-32">
              <h2 className="mb-4 text-[1.35rem] font-bold">{c.category}</h2>
              <div className="divide-y rounded-2xl border bg-card px-5">
                {c.items.map((i) => (
                  <div key={i.url + i.name} className="py-4">
                    <div className="flex items-start justify-between gap-4">
                      <a href={i.url} target="_blank" rel="noopener noreferrer" className="group inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                        <h3 className="font-semibold group-hover:text-primary group-hover:underline group-hover:underline-offset-4">{i.name}</h3>
                        <ExternalLink className="size-3.5 text-muted-foreground transition-colors group-hover:text-primary" />
                        {isNew(i) ? <NewBadge /> : null}
                      </a>
                      <KindBadge kind={i.kind} />
                    </div>
                    <p className="mt-1 max-w-[70ch] text-[15px] text-muted-foreground">{i.desc}</p>
                    {i.cmd ? <CopyCmd cmd={i.cmd} className="mt-3 max-w-2xl" /> : null}
                  </div>
                ))}
              </div>
            </section>
          ))}

          {byLesson.length && kind === "all" && !query ? (
            <section id="by-lesson" className="scroll-mt-32">
              <h2 className="mb-1 text-[1.35rem] font-bold">By lesson</h2>
              <p className="mb-4 text-sm text-muted-foreground">The same links, listed under the lesson that uses them.</p>
              <div className="divide-y rounded-2xl border bg-card">
                {byLesson.map(({ l, links }) => (
                  <div key={l.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:gap-6">
                    <a href={"#" + l.id} className="shrink-0 text-sm font-medium hover:text-primary sm:w-72">
                      <span className="text-muted-foreground tabular-nums">{l.n}</span> {l.title}
                      <span className="block text-xs font-normal text-muted-foreground">{moduleById[l.moduleId]?.title}</span>
                    </a>
                    <div className="flex flex-wrap gap-2">
                      {links.map((x) => (
                        <a key={x.url + x.label} href={x.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-primary/40 hover:text-primary">
                          {x.label} <ExternalLink className="size-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  )
}
