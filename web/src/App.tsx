import { Suspense, lazy, useEffect } from "react"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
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

const cheat = { id: "cheatsheet" as const, title: "Cheat sheet", minutes: 5, moduleId: "" as const, index: -1 as const, n: "" as const }

function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground md:px-6">
        <Logo />
        <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer">
          <a href="#syllabus" className="hover:text-foreground">Syllabus</a>
          <a href="#videos" className="hover:text-foreground">Videos</a>
          <a href="#resources" className="hover:text-foreground">Tools and links</a>
          <a href="#glossary" className="hover:text-foreground">Glossary</a>
          <a href="#cheatsheet" className="hover:text-foreground">Cheat sheet</a>
          <a href="#progress" className="hover:text-foreground">Progress</a>
        </nav>
        <p className="w-full text-xs">An independent study course, not affiliated with or endorsed by Anthropic. Claude and Claude Code are Anthropic's trademarks. Facts checked against the official docs in {CHECKED}.</p>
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
  else page = <Home />

  const key = lesson || hash === "cheatsheet" ? "reader" : mod ? "m-" + hash : ["videos", "glossary", "progress", "resources"].includes(hash) ? hash : "home"

  usePrefetchPages()
  useEffect(() => { document.title = title }, [title])
  useEffect(() => {
    if (key === "home" && hash) document.getElementById(hash)?.scrollIntoView()
    else if (!isReader) window.scrollTo({ top: 0 })
  }, [key, hash, isReader])

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={200}>
        <div className="min-h-screen bg-background">
          <TopBar withOutline={isReader || !!mod} wide={isReader} />
          <AnimatePresence mode="wait" initial={false}>
            <motion.main key={key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              <Suspense fallback={<div className="min-h-[70vh]" />}>{page}</Suspense>
            </motion.main>
          </AnimatePresence>
          {!isReader ? <Footer /> : null}
        </div>
      </TooltipProvider>
    </MotionConfig>
  )
}
