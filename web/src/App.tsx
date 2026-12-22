import { Component, Suspense, lazy, useEffect, useRef } from "react"
import type { ErrorInfo, ReactNode } from "react"
import { AnimatePresence, LazyMotion, MotionConfig, m as motion } from "motion/react"

const motionFeatures = () => import("@/lib/motion-features").then((r) => r.default)
import { TooltipProvider } from "@/components/ui/tooltip"
import { TopBar, Logo } from "@/components/course/TopBar"

// Each page is its own chunk: the first visit downloads only the page it opens.
const pages = {
  home: () => import("@/pages/Home"),
  module: () => import("@/pages/ModulePage"),
  lesson: () => import("@/pages/LessonPage"),
  extras: () => import("@/pages/Extras"),
  resources: () => import("@/pages/Resources"),
}
const Home = lazy(() => pages.home().then((m) => ({ default: m.Home })))
const ModulePage = lazy(() => pages.module().then((m) => ({ default: m.ModulePage })))
const LessonPage = lazy(() => pages.lesson().then((m) => ({ default: m.LessonPage })))
const VideosPage = lazy(() => pages.extras().then((m) => ({ default: m.VideosPage })))
const GlossaryPage = lazy(() => pages.extras().then((m) => ({ default: m.GlossaryPage })))
const ProgressPage = lazy(() => pages.extras().then((m) => ({ default: m.ProgressPage })))
const ResourcesPage = lazy(() => pages.resources().then((m) => ({ default: m.ResourcesPage })))

// Once the first page is up, fetch the others in the background so later clicks are instant.
function usePrefetchPages() {
  useEffect(() => {
    const run = () => Object.values(pages).forEach((load) => load().catch(() => {}))
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(run, { timeout: 4000 })
      return () => cancelIdleCallback(id)
    }
    const t = setTimeout(run, 2000)
    return () => clearTimeout(t)
  }, [])
}
import { lessonById, moduleById, CHECKED } from "@/data"
import { useHash } from "@/lib/store"

/** If a page throws (or a chunk from an older deploy is gone), show a way out instead of a blank screen. */
class PageErrorBoundary extends Component<{ children: ReactNode; resetKey: string }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }
  componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false })
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <h1 className="text-3xl font-bold">This page couldn't open</h1>
        <p className="mt-3 text-muted-foreground">The course may have just been updated. Reloading fetches the latest version; your progress and notes are kept.</p>
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={() => location.reload()} className="inline-flex h-11 items-center rounded-xl bg-primary px-5 font-semibold text-primary-foreground">Reload</button>
          <a href="#" className="inline-flex h-11 items-center rounded-xl border px-5 font-medium">Course home</a>
        </div>
      </div>
    )
  }
}

function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-bold">There's no page at this address</h1>
      <p className="mt-3 text-muted-foreground">The link may be old or mistyped. Find the lesson from the syllabus, or search with Ctrl K.</p>
      <div className="mt-6 flex gap-3">
        <a href="#syllabus" className="inline-flex h-11 items-center rounded-xl bg-primary px-5 font-semibold text-primary-foreground">Open the syllabus</a>
        <a href="#" className="inline-flex h-11 items-center rounded-xl border px-5 font-medium">Course home</a>
      </div>
    </div>
  )
}

/* Scroll memory for the Back button: remember where each page was, restore it on a history pop. */
if ("scrollRestoration" in history) history.scrollRestoration = "manual"
const scrollMemo = new Map<string, number>()
let poppedTo: string | null = null
window.addEventListener("popstate", () => (poppedTo = location.hash.slice(1)))
/** Scroll to y once the new page is tall enough (lazy pages and lesson text arrive a moment later). */
function scrollWhenReady(y: number) {
  const start = performance.now()
  const step = () => {
    if (document.documentElement.scrollHeight - innerHeight >= y || performance.now() - start > 1200) window.scrollTo(0, y)
    else requestAnimationFrame(step)
  }
  step()
}

/** Hashes that are sections of the home page rather than pages of their own. */
const HOME_SECTIONS = new Set(["", "paths", "syllabus"])

const cheat = { id: "cheatsheet" as const, title: "Cheat sheet", minutes: 5, practice: 0, moduleId: "" as const, index: -1 as const, n: "" as const }

function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-4 pt-12 pb-8 md:grid-cols-[1.4fr_1fr_1fr] md:px-6">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">A free, self-paced course on building real software with an AI coding agent. No account, no tracking: your progress and notes stay in this browser.</p>
        </div>
        <nav aria-label="Course" className="text-sm">
          <p className="font-semibold">Course</p>
          <ul className="mt-3 space-y-2 text-muted-foreground">
            <li><a href="#syllabus" className="hover:text-foreground">Syllabus</a></li>
            <li><a href="#paths" className="hover:text-foreground">Learning paths</a></li>
            <li><a href="#cheatsheet" className="hover:text-foreground">Cheat sheet</a></li>
            <li><a href="#progress" className="hover:text-foreground">My progress</a></li>
          </ul>
        </nav>
        <nav aria-label="Library" className="text-sm">
          <p className="font-semibold">Library</p>
          <ul className="mt-3 space-y-2 text-muted-foreground">
            <li><a href="#videos" className="hover:text-foreground">Video library</a></li>
            <li><a href="#resources" className="hover:text-foreground">Tools and links</a></li>
            <li><a href="#glossary" className="hover:text-foreground">Glossary</a></li>
            <li><a href="https://github.com/iammhador/agentic-coding" target="_blank" rel="noopener noreferrer" className="hover:text-foreground">Source and issues on GitHub</a></li>
          </ul>
        </nav>
        <p className="border-t pt-6 text-xs leading-relaxed text-muted-foreground md:col-span-3">An independent study course, not affiliated with or endorsed by Anthropic. Claude and Claude Code are Anthropic's trademarks. Facts checked against the official docs in {CHECKED}.</p>
      </div>
    </footer>
  )
}

export default function App() {
  const hash = useHash()
  const lesson = lessonById[hash]
  const mod = moduleById[hash]
  const isReader = !!lesson || hash === "cheatsheet"

  let page: React.ReactNode
  let title = "Agentic Coding with Claude Code"
  if (lesson) { page = <LessonPage lesson={lesson} />; title = `${lesson.n} ${lesson.title} · ${title}` }
  else if (hash === "cheatsheet") { page = <LessonPage lesson={cheat} />; title = `Cheat sheet · ${title}` }
  else if (mod) { page = <ModulePage m={mod} />; title = `${mod.title} · ${title}` }
  else if (hash === "videos") { page = <VideosPage />; title = `Video library · ${title}` }
  else if (hash === "glossary") { page = <GlossaryPage />; title = `Glossary · ${title}` }
  else if (hash === "resources") { page = <ResourcesPage />; title = `Tools and links · ${title}` }
  else if (hash === "progress") { page = <ProgressPage />; title = `My progress · ${title}` }
  else if (HOME_SECTIONS.has(hash)) page = <Home />
  else { page = <NotFound />; title = `Not found · ${title}` }

  const key = lesson || hash === "cheatsheet" ? "reader" : mod ? "m-" + hash : ["videos", "glossary", "progress", "resources"].includes(hash) ? hash : HOME_SECTIONS.has(hash) ? "home" : "not-found"

  usePrefetchPages()
  useEffect(() => { document.title = title }, [title])

  // remember the scroll position of the page being read
  const hashRef = useRef(hash)
  hashRef.current = hash
  useEffect(() => {
    let raf = 0
    const save = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => scrollMemo.set(hashRef.current, scrollY))
    }
    addEventListener("scroll", save, { passive: true })
    return () => removeEventListener("scroll", save)
  }, [])

  // a hash change that stays on the same page (home sections, lesson to lesson) is handled here;
  // a page change waits for the old page to fade out (onExitComplete below)
  const prevKey = useRef(key)
  useEffect(() => {
    const samePage = prevKey.current === key
    prevKey.current = key
    if (!samePage) return
    if (poppedTo === hash && scrollMemo.has(hash)) scrollWhenReady(scrollMemo.get(hash)!)
    else if (key === "home" && hash) document.getElementById(hash)?.scrollIntoView()
    else if (key === "reader") window.scrollTo(0, 0) // next or previous lesson
    poppedTo = null
  }, [key, hash])

  const afterExit = () => {
    const h = hashRef.current
    if (poppedTo === h && scrollMemo.has(h)) scrollWhenReady(scrollMemo.get(h)!)
    else if (!(key === "home" && h)) window.scrollTo(0, 0) // home sections scroll themselves once Home mounts
    poppedTo = null
    // move keyboard and screen-reader focus to the new page
    document.getElementById("main")?.focus({ preventScroll: true })
  }

  return (
    <LazyMotion features={motionFeatures} strict>
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={200}>
        <div className="min-h-screen bg-background">
          <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus() }} className="sr-only z-50 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
          <TopBar withOutline={isReader || !!mod} wide={isReader} />
          <AnimatePresence mode="wait" initial={false} onExitComplete={afterExit}>
            <motion.main id="main" tabIndex={-1} className="outline-none" key={key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
              <PageErrorBoundary resetKey={hash}>
                {/* the footer waits for the page, so it doesn't sit on screen and then jump down */}
                <Suspense fallback={<div className="min-h-screen" />}>
                  {page}
                  {!isReader ? <Footer /> : null}
                </Suspense>
              </PageErrorBoundary>
            </motion.main>
          </AnimatePresence>
        </div>
      </TooltipProvider>
    </MotionConfig>
    </LazyMotion>
  )
}
