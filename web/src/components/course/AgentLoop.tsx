import { useEffect, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { Search, ListChecks, Hammer, CircleCheck } from "lucide-react"
import { cn } from "@/lib/utils"

const steps = [
  { label: "Explore", icon: Search, line: "Reading routes/, tests/ and CLAUDE.md", pos: "left-1/2 top-0 -translate-x-1/2 -translate-y-1/2" },
  { label: "Plan", icon: ListChecks, line: "Plan: 3 steps, 2 files, 1 new test", pos: "right-0 top-1/2 translate-x-1/2 -translate-y-1/2" },
  { label: "Build", icon: Hammer, line: "Edit app/api/export/route.ts  +38", pos: "left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2" },
  { label: "Verify", icon: CircleCheck, line: "npm test  ✓ 12 passed", pos: "left-0 top-1/2 -translate-x-1/2 -translate-y-1/2" },
]

/** Hero picture: the agent loop as an orbit, with the active step lit and a live terminal line in the middle. */
export function AgentLoop({ className }: { className?: string }) {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduce) return
    const t = setInterval(() => setI((x) => (x + 1) % 4), 2200)
    return () => clearInterval(t)
  }, [reduce])

  return (
    <div className={cn("relative mx-auto aspect-square w-full max-w-[460px]", className)} aria-label="The agent loop: explore, plan, build, verify" role="img">
      <div className="absolute inset-[12%] rounded-full bg-brand-soft/70 blur-2xl" />
      <svg viewBox="0 0 100 100" className="absolute inset-[11%] size-[78%] overflow-visible">
        <circle cx="50" cy="50" r="50" fill="none" stroke="var(--border)" strokeWidth="0.6" />
        <circle cx="50" cy="50" r="50" fill="none" stroke="var(--brand)" strokeWidth="0.8" strokeDasharray="2 3" opacity="0.5" />
      </svg>
      {/* orbiting dot */}
      <motion.div className="absolute inset-[11%]" animate={{ rotate: i * 90 }} transition={{ type: "spring", stiffness: 60, damping: 16 }}>
        <span className="absolute left-1/2 top-0 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_0_6px_color-mix(in_oklab,var(--brand)_22%,transparent)]" />
      </motion.div>

      {/* nodes */}
      <div className="absolute inset-[11%]">
        {steps.map((s, k) => {
          const on = k === i
          return (
            <div key={s.label} className={cn("absolute", s.pos)}>
              <motion.div
                animate={{ scale: on ? 1.08 : 1 }}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium shadow-sm transition-colors duration-500",
                  on ? "border-primary bg-primary text-primary-foreground shadow-[0_12px_28px_-12px_var(--brand)]" : "bg-card",
                )}
              >
                <s.icon className="size-4" />
                {s.label}
              </motion.div>
            </div>
          )
        })}
      </div>

      {/* centre terminal */}
      <div className="absolute inset-[20%] flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0c1222] text-[#d6dcef] shadow-[0_30px_60px_-30px_rgba(15,30,90,.7)]">
        <div className="flex items-center gap-1.5 border-b border-white/10 bg-[#141b2f] px-3 py-2">
          <i className="size-2 rounded-full bg-[#ff6058]" />
          <i className="size-2 rounded-full bg-[#ffbd2e]" />
          <i className="size-2 rounded-full bg-[#28c941]" />
          <span className="ml-1.5 font-mono text-[10px] text-[#8b93b3]">claude</span>
        </div>
        <div className="flex flex-1 flex-col gap-1.5 px-3.5 py-3 font-mono text-[10px] leading-snug sm:text-[11.5px]">
          <p className="text-white"><span className="text-[#7d9bff]">&gt;</span> Add CSV export. Plan first.</p>
          {steps.slice(0, i + 1).map((st, j) => (
            <motion.p
              key={st.label}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(j < i ? "text-[#6f7896]" : j === 3 ? "text-[#4fd18b]" : "text-[#8fa9ff]")}
            >
              {j < i ? "✓" : "●"} {st.line}
            </motion.p>
          ))}
          <p className="mt-auto text-[#8b93b3]">
            {steps[i].label.toLowerCase()}…<span className="caret ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 rounded-[1px] bg-[#fbb13c]" />
          </p>
        </div>
      </div>
    </div>
  )
}
