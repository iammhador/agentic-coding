/* The heavier course data: module extras (quizzes, glossary, pitfalls, docs) and the links directory.
   Only the pages that need it import this module, so it stays out of the first download. */
import extrasJson from "./gen/extras.json"
import resourcesJson from "./gen/resources.json"
import { modules, type Extra, type LessonLink, type DirItem } from "./index"

const E = extrasJson as Record<string, Extra>
export const extraFor = (id: string): Extra | undefined => E[id]

export const glossary = modules
  .flatMap((m) => (E[m.id]?.terms ?? []).map((t) => ({ ...t, moduleId: m.id })))
  .sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }))

const R = resourcesJson as { lessons: Record<string, LessonLink[]>; directory: { category: string; items: DirItem[] }[] }
const safe = (u: string) => /^https:\/\//.test(u)
export const linksFor = (id: string): LessonLink[] => (R.lessons[id] ?? []).filter((l) => safe(l.url))
export const directory = R.directory
  .map((c) => ({ ...c, items: c.items.filter((i) => safe(i.url)) }))
  .filter((c) => c.items.length)
export const resourceCount = directory.reduce((a, c) => a + c.items.length, 0)
