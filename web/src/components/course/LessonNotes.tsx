import { useEffect, useRef, useState } from "react"
import { Bookmark, Check, NotebookPen } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { useBookmarks, useNotes } from "@/lib/store"
import { cn } from "@/lib/utils"

/** Bookmark toggle shown under the lesson title. */
export function BookmarkButton({ id }: { id: string }) {
  const { has, toggle } = useBookmarks()
  const on = has(id)
  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      aria-pressed={on}
      className={cn(
        "flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm font-medium transition-colors",
        on ? "border-primary/40 bg-brand-soft text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Bookmark className={cn("size-4", on && "fill-current")} />
      {on ? "Bookmarked" : "Bookmark"}
    </button>
  )
}

const fmt = (t: number) => new Date(t).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })

/** Private notes for one lesson. Saves itself shortly after you stop typing. Render with key={id}. */
export function LessonNotes({ id }: { id: string }) {
  const { notes, save } = useNotes()
  const stored = notes[id]
  const [text, setText] = useState(stored?.text ?? "")
  const [state, setState] = useState<"idle" | "typing" | "saved">("idle")
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pending = useRef<string | null>(null)

  // Rendered with key={id}, so each lesson gets a fresh instance. On leave, save anything not yet saved.
  useEffect(() => () => {
    clearTimeout(timer.current)
    if (pending.current !== null) save(id, pending.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onChange = (v: string) => {
    setText(v)
    setState("typing")
    pending.current = v
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      save(id, v)
      pending.current = null
      setState("saved")
    }, 600)
  }

  return (
    <section className="mt-12 rounded-2xl border bg-card p-5" aria-labelledby={`notes-${id}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={`notes-${id}`} className="flex items-center gap-2 font-semibold"><NotebookPen className="size-4.5 text-primary" /> My notes</h2>
        <span className="flex items-center gap-1 text-xs text-muted-foreground" aria-live="polite">
          {state === "typing" ? "Saving…" : state === "saved" ? <><Check className="size-3.5 text-ok" /> Saved</> : stored ? `Last edited ${fmt(stored.updated)}` : null}
        </span>
      </div>
      <Textarea
        value={text}
        onChange={(e) => onChange(e.target.value)}
        placeholder="What clicked, what to try on your own repo, questions for later…"
        className="mt-3 min-h-28 resize-y bg-background text-[15px] leading-relaxed md:text-[15px]"
        aria-label="Notes for this lesson"
      />
      <p className="mt-2 text-xs text-muted-foreground">Private to you and saved in this browser only. Find all your notes on the Progress page.</p>
    </section>
  )
}
