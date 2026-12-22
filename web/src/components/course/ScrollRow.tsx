import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * A single horizontal row of chips or tabs that can be wider than the screen.
 * No visible scrollbar: the cut-off edge fades out, arrow buttons appear on
 * pointer devices, and the active item ([data-active], [aria-pressed=true] or
 * [data-state=active]) is scrolled into view when it changes.
 */
export function ScrollRow({ children, className, innerClassName, active, label }: {
  children: React.ReactNode
  className?: string
  innerClassName?: string
  /** Changes whenever the selected item changes, so it can be scrolled into view. */
  active?: string
  label?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: false, end: false })

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setEdge({ start: el.scrollLeft > 2, end: el.scrollLeft < max - 2 })
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    if (el.firstElementChild) ro.observe(el.firstElementChild)
    return () => ro.disconnect()
  }, [measure])

  useEffect(() => {
    const el = ref.current
    const item = el?.querySelector<HTMLElement>("[data-active=true],[aria-pressed=true],[data-state=active]")
    if (!el || !item) return
    const left = item.offsetLeft - el.clientWidth / 2 + item.offsetWidth / 2
    el.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  }, [active])

  const nudge = (dir: 1 | -1) => {
    const el = ref.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" })
  }

  const mask = edge.start && edge.end
    ? "linear-gradient(to right,transparent,#000 48px,#000 calc(100% - 48px),transparent)"
    : edge.start ? "linear-gradient(to right,transparent,#000 48px)"
    : edge.end ? "linear-gradient(to right,#000 calc(100% - 48px),transparent)"
    : undefined

  return (
    <div className={cn("group/row relative min-w-0", className)} role={label ? "group" : undefined} aria-label={label}>
      <div
        ref={ref}
        onScroll={measure}
        className="no-scrollbar overflow-x-auto overscroll-x-contain"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      >
        <div className={cn("flex w-max gap-2", innerClassName)}>{children}</div>
      </div>
      {(["start", "end"] as const).map((side) =>
        edge[side] ? (
          <button
            key={side}
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => nudge(side === "start" ? -1 : 1)}
            className={cn(
              "absolute top-1/2 hidden size-8 -translate-y-1/2 place-items-center rounded-full border bg-background/95 text-muted-foreground shadow-sm transition-[opacity,color] hover:text-foreground pointer-fine:grid",
              "opacity-0 group-hover/row:opacity-100",
              side === "start" ? "left-0" : "right-0",
            )}
          >
            {side === "start" ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
          </button>
        ) : null,
      )}
    </div>
  )
}
