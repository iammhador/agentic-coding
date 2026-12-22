import { useCallback, useEffect, useRef, useState } from "react"
import { m as motion, AnimatePresence } from "motion/react"
import { CheckCircle2, XCircle, RotateCcw, Trophy, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import type { Extra } from "@/data"
import { useQuizScores } from "@/lib/store"
import { cn } from "@/lib/utils"

/** Scored module quiz: one question at a time, explanation after each answer, best score saved. */
export function Quiz({ moduleId, quiz }: { moduleId: string; quiz: Extra["quiz"] }) {
  const { scores, record } = useQuizScores()
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const [finished, setFinished] = useState(false)
  const nextBtn = useRef<HTMLButtonElement>(null)
  const moved = useRef(false)
  // after an answer, move focus to "Next"; after "Next", to the new question once it has appeared
  useEffect(() => {
    if (picked !== null) nextBtn.current?.focus()
  }, [picked])
  const questionRef = useCallback((el: HTMLHeadingElement | null) => {
    if (el && moved.current) el.focus({ preventScroll: true })
  }, [])
  if (!quiz.length) return null
  const q = quiz[i]
  const best = scores[moduleId]

  const choose = (k: number) => {
    if (picked !== null) return
    setPicked(k)
    if (k === q.answer) setRight((r) => r + 1)
  }
  const next = () => {
    moved.current = true
    if (i + 1 < quiz.length) {
      setI(i + 1)
      setPicked(null)
    } else {
      setFinished(true)
      record(moduleId, right)
    }
  }
  const restart = () => {
    setI(0)
    setPicked(null)
    setRight(0)
    setFinished(false)
  }

  if (finished) {
    const great = right >= quiz.length - 1
    return (
      <motion.div role="status" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="rounded-2xl border bg-card p-8 text-center">
        <div className={cn("mx-auto grid size-14 place-items-center rounded-2xl", great ? "bg-ok/15 text-ok" : "bg-brand-soft text-primary")}>
          <Trophy className="size-7" />
        </div>
        <p className="mt-4 text-3xl font-semibold tabular-nums">{right} / {quiz.length}</p>
        <p className="mt-2 text-muted-foreground">
          {great ? "Excellent. You have this module down." : right >= 3 ? "Good. Review the questions you missed, then move on." : "Worth another pass through the lessons before moving on."}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">Best score: {Math.max(best ?? 0, right)} / {quiz.length}</p>
        <Button variant="outline" className="mt-6 h-10 px-4" onClick={restart}><RotateCcw /> Try again</Button>
      </motion.div>
    )
  }

  return (
    <div className="rounded-2xl border bg-card p-5 md:p-7">
      <div className="mb-5 flex items-center gap-3 text-sm text-muted-foreground">
        <span className="tabular-nums">Question {i + 1} of {quiz.length}</span>
        <Progress value={((i + (picked !== null ? 1 : 0)) / quiz.length) * 100} className="h-1.5 flex-1" />
        {best !== undefined ? <span className="tabular-nums">Best {best}/{quiz.length}</span> : null}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
          <h3 ref={questionRef} tabIndex={-1} className="text-lg font-semibold leading-snug text-balance outline-none">{q.q}</h3>
          <div className="mt-4 grid gap-2" role="group" aria-label="Answers">
            {q.options.map((o, k) => {
              const isAns = k === q.answer
              const isPick = k === picked
              const show = picked !== null
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={isPick}
                  aria-disabled={show}
                  onClick={() => choose(k)}
                  className={cn(
                    "flex min-h-12 items-start gap-3 rounded-xl border px-4 py-3 text-left text-[15px] transition-all",
                    !show && "hover:border-primary/50 hover:bg-brand-soft/50",
                    show && isAns && "border-ok/60 bg-ok/10",
                    show && isPick && !isAns && "border-destructive/50 bg-destructive/10",
                    show && !isAns && !isPick && "opacity-60",
                  )}
                >
                  <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border text-xs font-semibold", show && isAns && "border-ok bg-ok text-background", show && isPick && !isAns && "border-destructive bg-destructive text-background")}>
                    {show && isAns ? <CheckCircle2 className="size-4" /> : show && isPick ? <XCircle className="size-4" /> : String.fromCharCode(65 + k)}
                  </span>
                  <span>{o}</span>
                </button>
              )
            })}
          </div>
          <div role="status">
            {picked !== null ? (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-xl bg-muted/60 p-4 text-[15px] leading-relaxed">
                <p className={cn("mb-1 font-semibold", picked === q.answer ? "text-ok" : "text-destructive")}>{picked === q.answer ? "Correct" : "Not quite"}</p>
                <p className="text-muted-foreground">{q.explain}</p>
              </motion.div>
            ) : null}
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="mt-5 flex justify-end">
        <Button ref={nextBtn} className="h-10 px-4" disabled={picked === null} onClick={next}>
          {i + 1 < quiz.length ? "Next question" : "See my score"} <ArrowRight />
        </Button>
      </div>
    </div>
  )
}
