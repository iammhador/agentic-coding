import { useEffect, useRef, useState } from "react"
import { m as motion, useInView, useReducedMotion } from "motion/react"
import { Search, ListChecks, Hammer, CircleCheck, RotateCw } from "lucide-react"
import { cn } from "@/lib/utils"

const steps = [
  { label: "Explore", icon: Search, lines: ["Read app/api/reports/route.ts and 2 tests", "CLAUDE.md: validate input with zod, test with Vitest"] },
  { label: "Plan", icon: ListChecks, lines: ["1. Add GET /api/reports/export (CSV stream)", "2. Test the header row and escaped commas"] },
  { label: "Build", icon: Hammer, lines: ["Edit app/api/reports/export/route.ts  +38", "Write tests/reports-export.test.ts  +41"] },
  { label: "Verify", icon: CircleCheck, lines: ["npm test       ✓ 14 passed", "npm run lint   ✓ no problems"] },
]
const LOOPS = 2

/**
 * Hero picture: one session going round the agent loop. All four steps are always on screen (later ones dimmed),
 * so the terminal is never empty. It plays twice while visible, then rests on the finished run.
 */
export function AgentLoop({ className }: { className?: string }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.4 })
  const [i, setI] = useState(reduce ? 3 : 0)
  const [loops, setLoops] = useState(0)
  const [paused, setPaused] = useState(false)
  const running = !reduce && inView && !paused && loops < LOOPS

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      if (document.hidden) return
      setI((x) => {
        if (x < 3) return x + 1
        setLoops((n) => n + 1)
        return 0
      })
    }, 2000)
    return () => clearInterval(t)
  }, [running])
  const shown = loops >= LOOPS ? 3 : i

  return (
    <div
      ref={ref}
      className={cn("mx-auto w-full max-w-[540px]", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="img"
      aria-label="A Claude Code session going round the agent loop: explore, plan, build, verify"
    >
      <ol className="relative grid grid-cols-4 gap-1 rounded-xl border bg-card p-1 text-[13px] font-medium sm:text-sm" aria-hidden="true">
        {steps.map((s, k) => (
          <li key={s.label} className={cn("relative flex items-center justify-center gap-1.5 rounded-lg py-2 transition-colors duration-300", k === shown ? "text-primary-foreground" : k < shown ? "text-foreground" : "text-muted-foreground")}>
            {k === shown ? <motion.span layoutId="loop-pill" className="absolute inset-0 rounded-lg bg-primary" transition={{ type: "spring", stiffness: 380, damping: 32 }} /> : null}
            <s.icon className="relative size-4 shrink-0" />
            <span className="relative">{s.label}</span>
          </li>
        ))}
      </ol>

      <div className="mt-3 overflow-hidden rounded-2xl border border-white/10 bg-[#0c1222] text-[#d6dcef] shadow-[0_30px_60px_-34px_rgba(15,30,90,.75)]" aria-hidden="true">
        <div className="flex items-center gap-1.5 border-b border-white/10 bg-[#141b2f] px-4 py-2.5">
          <i className="size-2.5 rounded-full bg-[#ff6058]" />
          <i className="size-2.5 rounded-full bg-[#ffbd2e]" />
          <i className="size-2.5 rounded-full bg-[#28c941]" />
          <span className="ml-2 font-mono text-xs text-[#8b93b3]">~/acme-reports  claude</span>
        </div>
        <div className="space-y-3 px-4 py-4 font-mono text-[12px] leading-relaxed sm:px-5 sm:text-[13px]">
          <p className="text-white">
            <span className="text-[#7d9bff]">&gt;</span> Add a CSV export to the reports page. Plan first, then build it with a test.
          </p>
          {steps.map((s, k) => (
            <div key={s.label} className={cn("transition-opacity duration-500", k > shown && "opacity-30")}>
              <p className={cn("font-semibold", k === shown ? (k === 3 ? "text-[#4fd18b]" : "text-[#8fa9ff]") : k < shown ? "text-[#9aa3c0]" : "text-[#6f7896]")}>
                {k < shown || (k === 3 && k === shown) ? "✓" : k === shown ? "●" : "○"} {s.label}
              </p>
              {s.lines.map((l) => (
                <p key={l} className="pl-4 text-[#aab3cf]">{l}</p>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
        <RotateCw className="size-3.5" /> The loop you practice in every lesson
      </p>
    </div>
  )
}
