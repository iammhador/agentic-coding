import courseJson from "./gen/course.json"
import videosJson from "./gen/videos.json"
import counts from "./gen/counts.json"
import {
  Compass, Terminal, Layers, Repeat, FileText, ShieldCheck, Network, Wrench, Webhook, Plug,
  ClipboardCheck, GitPullRequest, GitBranch, Rocket, BookOpenCheck, Building2, type LucideIcon,
} from "lucide-react"

/** minutes: reading time; practice: hands-on time for the "Try it" exercise. */
export type Lesson = { id: string; title: string; minutes: number; practice: number; moduleId: string; index: number; n: string }
export type Module = { id: string; n: number; title: string; blurb: string; lessons: Lesson[]; minutes: number; practice: number; icon: LucideIcon }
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

type RawModule = { id: string; title: string; blurb: string; lessons: [string, string, number, number][] }
const raw = courseJson as { title: string; modules: RawModule[] }

/** When links and facts were last checked, and the Claude Code version the lessons match. Update both on every refresh. */
export const CHECKED = "December 2026"
export const CC_VERSION = "2.1.354"

export const lessons: Lesson[] = []
export const modules: Module[] = raw.modules.map((m, mi) => {
  const ls = m.lessons.map(([id, title, minutes, practice]) => {
    const l: Lesson = { id, title, minutes, practice: practice ?? 0, moduleId: m.id, index: lessons.length, n: id.slice(1).replace("-", ".") }
    lessons.push(l)
    return l
  })
  return { id: m.id, n: mi + 1, title: m.title, blurb: m.blurb, lessons: ls, minutes: ls.reduce((a, l) => a + l.minutes, 0), practice: ls.reduce((a, l) => a + l.practice, 0), icon: icons[mi] ?? Compass }
})
export const lessonById = Object.fromEntries(lessons.map((l) => [l.id, l]))
export const moduleById = Object.fromEntries(modules.map((m) => [m.id, m]))
export const totalMinutes = lessons.reduce((a, l) => a + l.minutes, 0)
export const totalPractice = lessons.reduce((a, l) => a + l.practice, 0)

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

export const paths = [
  { id: "start", title: "Get productive", level: "Start here", step: 1, desc: "Install Claude Code, learn the agent loop, manage context, set up CLAUDE.md and decide what it may do without asking. Enough to use it safely on real work.", modules: ["m1", "m2", "m3", "m4", "m5", "m6"] },
  { id: "custom", title: "Customize and extend", level: "After the basics", step: 2, desc: "Subagents, skills, hooks and MCP: shape Claude Code around your team and your stack.", modules: ["m7", "m8", "m9", "m10"] },
  { id: "scale", title: "Ship like a team", level: "Advanced", step: 3, desc: "Spec-driven development, CI automation, parallel agents and a full capstone project from an empty folder.", modules: ["m11", "m12", "m13", "m14"] },
  { id: "work", title: "Use it at work", level: "Any time after the basics", step: 0, desc: "Playbooks for bugs, tests, refactors and upgrades, plus cost, IDEs, team rollout and the Agent SDK. Take it alongside the other paths.", modules: ["m15", "m16"] },
].map((p) => ({ ...p, modules: p.modules.filter((id) => moduleById[id]) })).filter((p) => p.modules.length)
/** Reading plus hands-on time for a set of modules. */
export const pathMinutes = (ids: string[]) => ids.reduce((a, id) => a + (moduleById[id] ? moduleById[id].minutes + moduleById[id].practice : 0), 0)
export const fmtHours = (min: number) => (min < 60 ? `${min} min` : `${Math.round((min / 60) * 2) / 2} h`)

export type ResourceKind = "install" | "docs" | "repo" | "skill" | "mcp" | "tool" | "course"
export type LessonLink = { label: string; url: string; kind: ResourceKind; note?: string; added?: string }
export type DirItem = { name: string; desc: string; url: string; kind: ResourceKind; cmd?: string; added?: string }

/** Counts for pages that don't load the full data (see ./extras.ts). */
export const resourceTotal: number = counts.resources
export const glossaryTotal: number = counts.terms
