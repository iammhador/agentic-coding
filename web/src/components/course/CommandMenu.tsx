import { useEffect, useMemo, useState } from "react"
import { BookOpen, LayoutGrid, PlayCircle, BookA, BarChart3, ScrollText, Home, Hash, Link2, ExternalLink, Bookmark } from "lucide-react"
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { modules, lessonById, moduleById } from "@/data"
import { glossary, directory } from "@/data/extras"

const tools = directory.flatMap((c) => c.items.map((i) => ({ ...i, category: c.category })))
import { go, useBookmarks } from "@/lib/store"

type Doc = { id: string; t: string; m: string; h: string[]; x: string }
let indexPromise: Promise<Doc[]> | null = null
const loadIndex = () =>
  (indexPromise ??= fetch("search.json")
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status))
      return r.json() as Promise<Doc[]>
    })
    .catch(() => {
      indexPromise = null // try again next time the menu opens
      return [] as Doc[]
    }))

const pages = [
  { id: "", t: "Course home", icon: Home },
  { id: "videos", t: "Video library", icon: PlayCircle },
  { id: "resources", t: "Tools and links", icon: Link2 },
  { id: "glossary", t: "Glossary", icon: BookA },
  { id: "progress", t: "My progress", icon: BarChart3 },
  { id: "cheatsheet", t: "Cheat sheet", icon: ScrollText },
]

function snippet(text: string, q: string) {
  const i = text.toLowerCase().indexOf(q)
  if (i < 0) return ""
  const s = Math.max(0, i - 50)
  return (s ? "…" : "") + text.slice(s, i + q.length + 80).trim() + "…"
}

export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [q, setQ] = useState("")
  const [docs, setDocs] = useState<Doc[]>([])
  const { bookmarks } = useBookmarks()
  useEffect(() => {
    if (open) loadIndex().then(setDocs)
    else setQ("")
  }, [open])

  const query = q.trim().toLowerCase()
  const results = useMemo(() => {
    if (!query) return { lessons: [] as (Doc & { s: string; score: number })[], mods: modules.slice(0, 0), terms: glossary.slice(0, 0), tools: tools.slice(0, 0), pgs: pages }
    const words = query.split(/\s+/)
    const lessons = docs
      .map((d) => {
        const t = d.t.toLowerCase(), h = d.h.join(" ").toLowerCase(), x = d.x.toLowerCase()
        if (!words.every((w) => t.includes(w) || h.includes(w) || x.includes(w))) return null
        const score = words.reduce((a, w) => a + (t.includes(w) ? 10 : 0) + (h.includes(w) ? 4 : 0) + Math.min(x.split(w).length - 1, 6), 0)
        return { ...d, score, s: t.includes(query) ? "" : snippet(d.x, words[0]) }
      })
      .filter((d): d is Doc & { s: string; score: number } => !!d)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
    const mods = modules.filter((m) => (m.title + " " + m.blurb).toLowerCase().includes(query)).slice(0, 5)
    const terms = glossary.filter((g) => g.term.toLowerCase().includes(query)).slice(0, 6)
    const pgs = pages.filter((p) => p.t.toLowerCase().includes(query))
    const tl = tools.filter((i) => words.every((w) => `${i.name} ${i.desc} ${i.category}`.toLowerCase().includes(w))).slice(0, 6)
    return { lessons, mods, terms, tools: tl, pgs }
  }, [query, docs])

  const pick = (h: string) => {
    onOpenChange(false)
    go(h)
  }
  const empty = query && !results.lessons.length && !results.mods.length && !results.terms.length && !results.tools.length && !results.pgs.length

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search the course" description="Search lessons, modules, glossary terms and pages" className="sm:max-w-2xl">
      <Command shouldFilter={false}>
      <CommandInput placeholder="Search lessons, commands, concepts…" value={q} onValueChange={setQ} />
      <CommandList className="max-h-[min(60vh,520px)]">
        {empty ? <CommandEmpty>No matches for “{q}”. Try a command like /compact or a word like hooks.</CommandEmpty> : null}
        {!query && bookmarks.length ? (
          <CommandGroup heading="Bookmarks">
            {bookmarks.filter((id) => lessonById[id]).map((id) => (
              <CommandItem key={"bm-" + id} value={"bm-" + id} onSelect={() => pick(id)}>
                <Bookmark className="fill-current text-primary" />
                <span className="text-muted-foreground tabular-nums">{lessonById[id].n}</span> {lessonById[id].title}
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}
        {!query ? (
          <CommandGroup heading="Modules">
            {modules.map((m) => (
              <CommandItem key={m.id} value={m.id} onSelect={() => pick(m.id)}>
                <m.icon className="text-primary" />
                <span className="text-muted-foreground tabular-nums">{m.n}.</span> {m.title}
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}
        {results.lessons.length ? (
          <CommandGroup heading="Lessons">
            {results.lessons.map((d) => {
              const l = lessonById[d.id]
              return (
                <CommandItem key={d.id} value={d.id} onSelect={() => pick(d.id)} className="items-start">
                  <BookOpen className="mt-0.5 text-primary" />
                  <div className="min-w-0">
                    <div className="font-medium">
                      {l ? <span className="mr-1.5 text-muted-foreground tabular-nums">{l.n}</span> : null}
                      {d.t}
                    </div>
                    {d.s ? <div className="line-clamp-2 text-xs text-muted-foreground">{d.s}</div> : d.m ? <div className="text-xs text-muted-foreground">{moduleById[d.m]?.title}</div> : null}
                  </div>
                </CommandItem>
              )
            })}
          </CommandGroup>
        ) : null}
        {results.mods.length ? (
          <CommandGroup heading="Modules">
            {results.mods.map((m) => (
              <CommandItem key={m.id} value={"mod-" + m.id} onSelect={() => pick(m.id)}>
                <LayoutGrid className="text-primary" /> Module {m.n}: {m.title}
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}
        {results.terms.length ? (
          <CommandGroup heading="Glossary">
            {results.terms.map((g) => (
              <CommandItem key={g.term} value={"term-" + g.term} onSelect={() => pick("glossary")} className="items-start">
                <Hash className="mt-0.5 text-primary" />
                <div className="min-w-0">
                  <div className="font-medium">{g.term}</div>
                  <div className="line-clamp-1 text-xs text-muted-foreground">{g.def}</div>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}
        {results.tools.length ? (
          <CommandGroup heading="Tools and links">
            {results.tools.map((i) => (
              <CommandItem key={i.url + i.name} value={"tool-" + i.url + i.name} onSelect={() => { onOpenChange(false); window.open(i.url, "_blank", "noopener,noreferrer") }} className="items-start">
                <ExternalLink className="mt-0.5 text-primary" />
                <div className="min-w-0">
                  <div className="font-medium">{i.name}</div>
                  <div className="line-clamp-1 text-xs text-muted-foreground">{i.desc}</div>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}
        {results.pgs.length ? (
          <CommandGroup heading="Pages">
            {results.pgs.map((p) => (
              <CommandItem key={p.id || "home"} value={"page-" + p.id} onSelect={() => pick(p.id)}>
                <p.icon className="text-primary" /> {p.t}
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}
      </CommandList>
      </Command>
    </CommandDialog>
  )
}
