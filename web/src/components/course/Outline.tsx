import { useState, useEffect, useRef } from "react"
import { ChevronRight, CheckCircle2, Circle, ScrollText, Link2, PlayCircle, Bookmark } from "lucide-react"
import { modules, lessonById } from "@/data"
import { useBookmarks, useDone, useHash } from "@/lib/store"
import { cn } from "@/lib/utils"

/** Course outline: modules with their lessons, ticks and per-module progress. */
export function Outline({ className }: { className?: string }) {
  const hash = useHash()
  const { done } = useDone()
  const { has: marked } = useBookmarks()
  const current = lessonById[hash]?.moduleId ?? (/^m\d+$/.test(hash) ? hash : "")
  const ref = useRef<HTMLElement>(null)
  // Only the current module starts expanded, so the list stays short.
  const [open, setOpen] = useState<Record<string, boolean>>(() => (current ? { [current]: true } : {}))
  useEffect(() => {
    if (current) setOpen({ [current]: true })
  }, [current])
  // Keep the current lesson visible in the scrolling outline without moving the page itself.
  useEffect(() => {
    const nav = ref.current
    const item = nav?.querySelector<HTMLElement>("[aria-current=page]") ?? nav?.querySelector<HTMLElement>("[data-current=true]")
    let box = nav as HTMLElement | null
    while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement
    if (!item || !box || box === document.documentElement || box === document.body) return
    const a = item.getBoundingClientRect(), b = box.getBoundingClientRect()
    if (a.top < b.top + 8 || a.bottom > b.bottom - 8) box.scrollTop += a.top - b.top - b.height / 3
  }, [hash, open])

  return (
    <nav ref={ref} aria-label="Course outline" className={cn("space-y-1 text-sm", className)}>
      {modules.map((m) => {
        const d = m.lessons.filter((l) => done.has(l.id)).length
        const isOpen = !!open[m.id]
        return (
          <div key={m.id}>
            <div data-current={current === m.id} className={cn("flex items-center rounded-lg", current === m.id && "bg-muted/70")}>
              <button
                onClick={() => setOpen((o) => ({ ...o, [m.id]: !o[m.id] }))}
                className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:text-foreground"
                aria-expanded={isOpen}
                aria-label={`${isOpen ? "Collapse" : "Expand"} module ${m.n}`}
              >
                <ChevronRight className={cn("size-4 transition-transform", isOpen && "rotate-90")} />
              </button>
              <a href={"#" + m.id} className={cn("flex min-h-9 flex-1 items-center gap-2 py-1.5 pr-2 font-medium", hash === m.id && "text-primary")}>
                <m.icon className="size-4 shrink-0 text-primary" />
                <span className="flex-1 leading-tight">{m.title}</span>
                <span className={cn("text-[11px] tabular-nums text-muted-foreground", d === m.lessons.length && "text-ok")}>{d}/{m.lessons.length}</span>
              </a>
            </div>
            {isOpen ? (
              <ol className="relative mt-0.5 mb-2 ml-[18px] border-l pl-2">
                {m.lessons.map((l) => {
                  const on = hash === l.id
                  const ok = done.has(l.id)
                  return (
                    <li key={l.id}>
                      <a
                        href={"#" + l.id}
                        aria-current={on ? "page" : undefined}
                        className={cn(
                          "flex items-start gap-2 rounded-md px-2 py-1.5 leading-snug text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                          on && "bg-brand-soft font-medium text-primary hover:bg-brand-soft hover:text-primary",
                        )}
                      >
                        {ok ? <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-ok" /> : <Circle className="mt-0.5 size-3.5 shrink-0 opacity-50" />}
                        <span className="flex-1">{l.title}</span>
                        {marked(l.id) ? <Bookmark className="mt-0.5 size-3.5 shrink-0 fill-current text-primary" aria-label="Bookmarked" /> : null}
                      </a>
                    </li>
                  )
                })}
              </ol>
            ) : null}
          </div>
        )
      })}
      <div className="mt-3 space-y-1 border-t pt-3">
        <a href="#videos" className={cn("flex items-center gap-2 rounded-lg px-2.5 py-2 font-medium hover:bg-muted", hash === "videos" && "text-primary")}><PlayCircle className="size-4 text-primary" /> Video library</a>
        <a href="#resources" className={cn("flex items-center gap-2 rounded-lg px-2.5 py-2 font-medium hover:bg-muted", hash === "resources" && "text-primary")}><Link2 className="size-4 text-primary" /> Tools and links</a>
        <a href="#cheatsheet" className={cn("flex items-center gap-2 rounded-lg px-2.5 py-2 font-medium hover:bg-muted", hash === "cheatsheet" && "text-primary")}><ScrollText className="size-4 text-primary" /> Cheat sheet</a>
      </div>
    </nav>
  )
}
