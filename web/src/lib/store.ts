import { flushSync } from "react-dom"
import { useSyncExternalStore } from "react"

/* Small localStorage-backed stores. Keys are kept from the first version so progress carries over. */
const DONE = "ccfc-done-v1"
const QUIZ = "ccfc-quiz-v1"
const MODE = "ccfc-mode"

/** Read JSON from localStorage; anything missing, unparsable or of a different shape than the default falls back to it. */
const read = <T,>(k: string, d: T): T => {
  try {
    const raw = localStorage.getItem(k)
    if (!raw) return d
    const v: unknown = JSON.parse(raw)
    if (Array.isArray(d)) return (Array.isArray(v) ? v.filter((x) => typeof x === "string") : d) as T
    if (d !== null && typeof d === "object") return (v !== null && typeof v === "object" && !Array.isArray(v) ? v : d) as T
    return (typeof v === typeof d ? v : d) as T
  } catch {
    return d
  }
}
const write = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* storage unavailable: keep in memory only */
  }
}

function createStore<T>(get: () => T) {
  let state = get()
  const subs = new Set<() => void>()
  return {
    get: () => state,
    set(next: T) {
      state = next
      subs.forEach((f) => f())
    },
    subscribe(f: () => void) {
      subs.add(f)
      return () => subs.delete(f)
    },
  }
}

const doneStore = createStore<string[]>(() => read<string[]>(DONE, []))
const quizStore = createStore<Record<string, number>>(() => read(QUIZ, {}))

export function useDone() {
  const list = useSyncExternalStore(doneStore.subscribe, doneStore.get)
  return {
    done: new Set(list),
    toggle(id: string) {
      const s = new Set(doneStore.get())
      if (s.has(id)) s.delete(id)
      else s.add(id)
      const next = [...s]
      write(DONE, next)
      doneStore.set(next)
    },
    reset() {
      write(DONE, [])
      doneStore.set([])
      write(QUIZ, {})
      quizStore.set({})
    },
  }
}

export function useQuizScores() {
  const scores = useSyncExternalStore(quizStore.subscribe, quizStore.get)
  return {
    scores,
    record(id: string, score: number) {
      const next = { ...quizStore.get(), [id]: Math.max(score, quizStore.get()[id] ?? 0) }
      write(QUIZ, next)
      quizStore.set(next)
    },
  }
}

/* theme: light unless the reader picked dark */
const modeStore = createStore<"light" | "dark">(() => {
  try {
    const saved = localStorage.getItem(MODE)
    if (saved === "dark" || saved === "light") return saved
    return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
  } catch {
    return "light"
  }
})
export const applyMode = (m: "light" | "dark") => {
  document.documentElement.classList.toggle("dark", m === "dark")
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", m === "dark" ? "#101321" : "#2258e5")
}
applyMode(modeStore.get())
export function useMode() {
  const mode = useSyncExternalStore(modeStore.subscribe, modeStore.get)
  return {
    mode,
    /** Switch theme. With a pointer position, the new theme grows as a circle from that point. */
    toggle(from?: { x: number; y: number }) {
      const next = mode === "dark" ? "light" : "dark"
      const commit = () => {
        try {
          localStorage.setItem(MODE, next)
        } catch {
          /* ignore */
        }
        applyMode(next)
        flushSync(() => modeStore.set(next))
      }
      const root = document.documentElement
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return commit()
      const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
      if (!doc.startViewTransition) {
        // no View Transitions: cross-fade the colours instead
        root.classList.add("theme-fade")
        commit()
        setTimeout(() => root.classList.remove("theme-fade"), 450)
        return
      }
      const x = from?.x ?? innerWidth - 40
      const y = from?.y ?? 28
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
      root.classList.add("theme-vt")
      const t = doc.startViewTransition(commit)
      t.ready
        .then(() =>
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
            { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" },
          ).finished,
        )
        .catch(() => {})
        .finally(() => root.classList.remove("theme-vt"))
    },
  }
}

/* hash routing: #m3 (module), #m3-2 (lesson), #videos, #glossary, #progress, #cheatsheet */
const hashStore = createStore<string>(() => location.hash.slice(1))
window.addEventListener("hashchange", () => hashStore.set(location.hash.slice(1)))
export const useHash = () => useSyncExternalStore(hashStore.subscribe, hashStore.get)
export const go = (h: string) => {
  if (location.hash.slice(1) === h) window.scrollTo({ top: 0 })
  location.hash = h
}

/* Lesson reader: whether the left course outline is hidden (focus mode). */
const SIDEBAR = "ccfc-outline-hidden"
const sidebarStore = createStore<boolean>(() => read<boolean>(SIDEBAR, false))
export function useOutlineHidden() {
  const hidden = useSyncExternalStore(sidebarStore.subscribe, sidebarStore.get)
  return {
    hidden,
    toggle() {
      const next = !sidebarStore.get()
      write(SIDEBAR, next)
      sidebarStore.set(next)
    },
  }
}

/* Export and import everything this site keeps (progress, quiz scores, bookmarks, notes, preferences). */
export function exportData(): string {
  const out: Record<string, unknown> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k?.startsWith("ccfc-")) {
      try {
        out[k] = JSON.parse(localStorage.getItem(k) ?? "null")
      } catch {
        out[k] = localStorage.getItem(k)
      }
    }
  }
  return JSON.stringify({ site: "agentic-coding", exported: new Date().toISOString(), data: out }, null, 2)
}
/** Returns the number of entries restored; throws on a file that isn't an export from this site. */
export function importData(text: string): number {
  const parsed: unknown = JSON.parse(text)
  const data = (parsed as { site?: string; data?: Record<string, unknown> })?.data
  if ((parsed as { site?: string })?.site !== "agentic-coding" || !data || typeof data !== "object") throw new Error("not an export from this site")
  const keys = Object.keys(data).filter((k) => k.startsWith("ccfc-"))
  keys.forEach((k) => write(k, data[k]))
  return keys.length
}

/* The learning path the learner chose last, so "Continue" follows it. */
const PATH = "ccfc-path-v1"
const pathStore = createStore<string>(() => read<string>(PATH, ""))
export function useChosenPath() {
  const path = useSyncExternalStore(pathStore.subscribe, pathStore.get)
  return {
    path,
    choose(id: string) {
      write(PATH, id)
      pathStore.set(id)
    },
  }
}

/* Bookmarks and per-lesson notes. Kept separate from progress: "Reset progress" leaves them alone. */
const BOOKMARKS = "ccfc-bookmarks-v1"
const NOTES = "ccfc-notes-v1"
export type Note = { text: string; updated: number }
const bookmarkStore = createStore<string[]>(() => read<string[]>(BOOKMARKS, []))
const noteStore = createStore<Record<string, Note>>(() => read<Record<string, Note>>(NOTES, {}))

export function useBookmarks() {
  const list = useSyncExternalStore(bookmarkStore.subscribe, bookmarkStore.get)
  return {
    bookmarks: list,
    has: (id: string) => list.includes(id),
    toggle(id: string) {
      const cur = bookmarkStore.get()
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
      write(BOOKMARKS, next)
      bookmarkStore.set(next)
    },
  }
}

export function useNotes() {
  const notes = useSyncExternalStore(noteStore.subscribe, noteStore.get)
  return {
    notes,
    save(id: string, text: string) {
      const next = { ...noteStore.get() }
      if (text.trim()) next[id] = { text, updated: Date.now() }
      else delete next[id]
      write(NOTES, next)
      noteStore.set(next)
    },
  }
}

/* Keep tabs in sync: a note or bookmark saved in one tab shows up in the others. */
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === BOOKMARKS) bookmarkStore.set(read<string[]>(BOOKMARKS, []))
    if (e.key === NOTES) noteStore.set(read<Record<string, Note>>(NOTES, {}))
  })
}
