import { Suspense, lazy, useEffect, useState } from "react"
import { AnimatePresence, m as motion } from "motion/react"
import { Search, Moon, Sun, Menu, PlayCircle, BookA, BarChart3, LayoutGrid, Link2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
// search (and its cmdk dependency) loads on first use, or when the pointer heads for the search box
const loadMenu = () => import("./CommandMenu")
const CommandMenu = lazy(() => loadMenu().then((m) => ({ default: m.CommandMenu })))
import { Outline } from "./Outline"
import { useDone, useMode, useHash } from "@/lib/store"
import { lessons } from "@/data"
import { cn } from "@/lib/utils"

const nav = [
  { h: "", t: "Course", icon: LayoutGrid },
  { h: "videos", t: "Videos", icon: PlayCircle },
  { h: "resources", t: "Tools and links", icon: Link2 },
  { h: "glossary", t: "Glossary", icon: BookA },
  { h: "progress", t: "Progress", icon: BarChart3 },
]

export function Logo() {
  return (
    <a href="#" className="flex shrink-0 items-center gap-2.5">
      <svg viewBox="0 0 256 256" className="size-8 shrink-0 drop-shadow-[0_6px_10px_rgb(34_88_229/0.35)]" aria-hidden="true">
        {/* "A" for Agentic, with a text cursor as its crossbar (brand/final/tile-small.svg) */}
        <rect width="256" height="256" rx="60" fill="#2258e5" />
        <path fill="none" stroke="#fff" strokeWidth="36" strokeLinecap="round" strokeLinejoin="round" d="M68 200L128 56L188 200" />
        <rect x="108" y="156" width="40" height="30" rx="6" fill="#fbb13c" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-tight whitespace-nowrap">Agentic Coding</span>{" "}
        <span className="mt-1 text-[11px] font-medium tracking-wide whitespace-nowrap text-muted-foreground">with Claude Code</span>
      </span>
    </a>
  )
}

export function TopBar({ withOutline, wide }: { withOutline?: boolean; wide?: boolean }) {
  const [open, setOpen] = useState(false)
  const [menuUsed, setMenuUsed] = useState(false)
  if (open && !menuUsed) setMenuUsed(true)
  const [menu, setMenu] = useState(false)
  const { mode, toggle } = useMode()
  const { done } = useDone()
  const hash = useHash()
  const pct = lessons.filter((l) => done.has(l.id)).length / lessons.length

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !/input|textarea|select/i.test((e.target as HTMLElement)?.tagName) && !(e.target as HTMLElement)?.isContentEditable)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", k)
    return () => window.removeEventListener("keydown", k)
  }, [])
  useEffect(() => setMenu(false), [hash])

  const active = (h: string) => (h === "" ? hash === "" || /^m\d+$/.test(hash) : hash === h)

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className={cn("mx-auto flex h-14 items-center gap-2 px-4 md:gap-4 md:px-6", wide ? "max-w-[1440px]" : "max-w-[1240px]")}>
        <Button variant="ghost" size="icon" className="size-10 lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
        <Logo />
        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main">
          {nav.map((n) => (
            <a key={n.t} href={"#" + n.h} aria-current={active(n.h) ? "page" : undefined} className={cn("relative rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground", active(n.h) && "text-foreground")}>
              {active(n.h) ? <motion.span layoutId="nav-active" className="absolute inset-0 rounded-lg bg-muted" transition={{ type: "spring", stiffness: 420, damping: 36 }} /> : null}
              <span className="relative">{n.t}</span>
            </a>
          ))}
        </nav>
        <div className="flex-1" />
        <button
          onClick={() => setOpen(true)}
          onPointerEnter={loadMenu}
          onFocus={loadMenu}
          className="flex h-10 w-10 items-center justify-center gap-2 rounded-xl border bg-muted/40 text-sm text-muted-foreground transition-colors hover:bg-muted md:w-64 md:justify-start md:px-3"
          aria-label="Search the course"
        >
          <Search className="size-4" />
          <span className="hidden md:inline">Search lessons…</span>
          <Kbd className="ml-auto hidden md:inline-flex">Ctrl K</Kbd>
        </button>
        {done.size ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <a href="#progress" aria-label={`Progress: ${lessons.filter((l) => done.has(l.id)).length} of ${lessons.length} lessons complete`} className="hidden items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium hover:bg-muted xl:flex">
              <span className="h-1.5 w-20 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary transition-all" style={{ width: pct * 100 + "%" }} /></span>
              <span className="tabular-nums">{Math.round(pct * 100)}%</span>
            </a>
          </TooltipTrigger>
          <TooltipContent>{lessons.filter((l) => done.has(l.id)).length} of {lessons.length} lessons complete</TooltipContent>
        </Tooltip>
        ) : null}
        <Button
          variant="outline"
          size="icon"
          className="size-10 overflow-hidden rounded-xl"
          onClick={(e) => {
            const b = e.currentTarget.getBoundingClientRect()
            toggle({ x: b.left + b.width / 2, y: b.top + b.height / 2 })
          }}
          aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={mode}
              initial={{ y: 18, rotate: -90, opacity: 0 }}
              animate={{ y: 0, rotate: 0, opacity: 1 }}
              exit={{ y: -18, rotate: 90, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid place-items-center"
            >
              {mode === "dark" ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
            </motion.span>
          </AnimatePresence>
        </Button>
      </div>
      {menuUsed ? (
        <Suspense fallback={null}>
          <CommandMenu open={open} onOpenChange={setOpen} />
        </Suspense>
      ) : null}
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="left" className="w-[min(360px,90vw)] gap-0 p-0">
          <SheetHeader className="border-b">
            <SheetTitle><Logo /></SheetTitle>
            <SheetDescription className="sr-only">Course navigation</SheetDescription>
          </SheetHeader>
          <div className="grid grid-cols-2 gap-2 border-b p-3">
            {nav.map((n) => (
              <a key={n.t} href={"#" + n.h} className={cn("flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium", active(n.h) && "border-primary/40 bg-brand-soft text-primary")}>
                <n.icon className="size-4" /> {n.t}
              </a>
            ))}
          </div>
          {withOutline !== false ? <Outline className="scroll-quiet flex-1 overflow-y-auto p-3" /> : null}
        </SheetContent>
      </Sheet>
    </header>
  )
}
