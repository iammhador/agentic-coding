import courseJson from "./gen/course.json"
import videosJson from "./gen/videos.json"
import extrasJson from "./gen/extras.json"
import resourcesJson from "./gen/resources.json"
import {
  Compass, Terminal, Layers, Repeat, FileText, ShieldCheck, Network, Wrench, Webhook, Plug,
  ClipboardCheck, GitPullRequest, GitBranch, Rocket, BookOpenCheck, Building2, type LucideIcon,
} from "lucide-react"

export type Lesson = { id: string; title: string; minutes: number; moduleId: string; index: number; n: string }
export type Module = { id: string; n: number; title: string; blurb: string; lessons: Lesson[]; minutes: number; icon: LucideIcon }
export type Video = { title: string; by: string; url: string; year?: string; length?: string; why: string; added?: string }
/** Items tagged with `added` in the latest refresh get a "New" badge. */
export const isNew = (x: { added?: string }) => !!x.added && x.added === LATEST_REFRESH
export const LATEST_REFRESH = "2026-12"
export type Term = { term: string; def: string }
export type Extra = {
  summary: string
  outcomes: string[]
  terms: Term[]
  pitfalls: { mistake: string; fix: string }[]
  docs: { title: string; url: string }[]
  quiz: { q: string; options: string[]; answer: number; explain: string }[]
}

const icons: LucideIcon[] = [Compass, Terminal, Layers, Repeat, FileText, ShieldCheck, Network, Wrench, Webhook, Plug, ClipboardCheck, GitPullRequest, GitBranch, Rocket, BookOpenCheck, Building2]

type RawModule = { id: string; title: string; blurb: string; lessons: [string, string, number][] }
const raw = courseJson as { title: string; modules: RawModule[] }

/** When links and facts were last checked, and the Claude Code version the lessons match. Update both on every refresh. */
export const CHECKED = "December 2026"
export const CC_VERSION = "2.1.354"

export const lessons: Lesson[] = []
export const modules: Module[] = raw.modules.map((m, mi) => {
  const ls = m.lessons.map(([id, title, minutes]) => {
    const l: Lesson = { id, title, minutes, moduleId: m.id, index: lessons.length, n: id.slice(1).replace("-", ".") }
    lessons.push(l)
    return l
  })
  return { id: m.id, n: mi + 1, title: m.title, blurb: m.blurb, lessons: ls, minutes: ls.reduce((a, l) => a + l.minutes, 0), icon: icons[mi] ?? Compass }
})
export const lessonById = Object.fromEntries(lessons.map((l) => [l.id, l]))
export const moduleById = Object.fromEntries(modules.map((m) => [m.id, m]))
export const totalMinutes = lessons.reduce((a, l) => a + l.minutes, 0)

const V = videosJson as Record<string, Video[]>
export const videosFor = (id: string): Video[] => V[id] ?? []
export const courses: Video[] = V.courses ?? []
export const videoCount = modules.reduce((a, m) => a + videosFor(m.id).length, 0)
export const allVideos: (Video & { moduleId: string })[] = modules.flatMap((m) => videosFor(m.id).map((v) => ({ ...v, moduleId: m.id })))
/** "1 h 16 min" or "40 min" to minutes; unknown lengths count as 0. */
export const lengthMinutes = (len?: string) => {
  const h = len?.match(/(\d+)\s*h/)?.[1], m = len?.match(/(\d+)\s*min/)?.[1]
  return (h ? +h * 60 : 0) + (m ? +m : 0)
}
export const videoMinutes = allVideos.reduce((a, v) => a + lengthMinutes(v.length), 0)

const E = extrasJson as Record<string, Extra>
export const extraFor = (id: string): Extra | undefined => E[id]

export const glossary = modules
  .flatMap((m) => (E[m.id]?.terms ?? []).map((t) => ({ ...t, moduleId: m.id })))
  .sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }))

export const paths = [
  { id: "start", title: "Get productive", level: "Beginner", desc: "Install Claude Code, learn the agent loop, manage context and set up CLAUDE.md. Enough to use it well on real work.", modules: ["m1", "m2", "m3", "m4", "m5"] },
  { id: "custom", title: "Customize and extend", level: "Practitioner", desc: "Permissions, subagents, skills, hooks and MCP: shape Claude Code around your team and your stack.", modules: ["m6", "m7", "m8", "m9", "m10"] },
  { id: "scale", title: "Ship like a team", level: "Advanced", desc: "Spec-driven development, CI automation, parallel agents and a full capstone project from an empty folder.", modules: ["m11", "m12", "m13", "m14"] },
  { id: "work", title: "Use it at work", level: "Professional", desc: "Repeatable playbooks for bugs, tests, refactors and upgrades, plus cost, IDEs, team rollout and the Agent SDK.", modules: ["m15", "m16"] },
].map((p) => ({ ...p, modules: p.modules.filter((id) => moduleById[id]) })).filter((p) => p.modules.length)
export const pathMinutes = (ids: string[]) => ids.reduce((a, id) => a + (moduleById[id]?.minutes ?? 0), 0)
export const fmtHours = (min: number) => (min < 60 ? `${min} min` : `${Math.round((min / 60) * 10) / 10} h`)

export type ResourceKind = "install" | "docs" | "repo" | "skill" | "mcp" | "tool" | "course"
export type LessonLink = { label: string; url: string; kind: ResourceKind; note?: string; added?: string }
export type DirItem = { name: string; desc: string; url: string; kind: ResourceKind; cmd?: string; added?: string }
const R = resourcesJson as { lessons: Record<string, LessonLink[]>; directory: { category: string; items: DirItem[] }[] }
const safe = (u: string) => /^https:\/\//.test(u)
export const linksFor = (id: string): LessonLink[] => (R.lessons[id] ?? []).filter((l) => safe(l.url))
export const directory = R.directory
  .map((c) => ({ ...c, items: c.items.filter((i) => safe(i.url)) }))
  .filter((c) => c.items.length)
export const resourceCount = directory.reduce((a, c) => a + c.items.length, 0)
