import { useEffect, useRef, useState } from "react"
import hljs from "highlight.js/lib/core"
import bash from "highlight.js/lib/languages/bash"
import json from "highlight.js/lib/languages/json"
import yaml from "highlight.js/lib/languages/yaml"
import markdown from "highlight.js/lib/languages/markdown"
import typescript from "highlight.js/lib/languages/typescript"
import javascript from "highlight.js/lib/languages/javascript"
import php from "highlight.js/lib/languages/php"
import python from "highlight.js/lib/languages/python"
import xml from "highlight.js/lib/languages/xml"

Object.entries({ bash, json, yaml, markdown, typescript, javascript, php, python, xml }).forEach(([n, l]) => hljs.registerLanguage(n, l))

const cache = new Map<string, Promise<Document>>()
const load = (file: string) => {
  if (!cache.has(file)) {
    cache.set(
      file,
      fetch(`content/${file}.html`)
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status))
          return r.text()
        })
        .then((t) => new DOMParser().parseFromString(`<body>${t}</body>`, "text/html")),
    )
  }
  return cache.get(file)!
}
export const fileFor = (id: string) => (id === "cheatsheet" ? "cheatsheet" : "m" + id.slice(1).split("-")[0].padStart(2, "0"))

export type Heading = { id: string; text: string }

function enhance(root: HTMLElement): Heading[] {
  root.querySelectorAll("pre").forEach((pre) => {
    const box = document.createElement("div")
    box.className = "codebox"
    pre.replaceWith(box)
    if (pre.dataset.label) {
      const p = document.createElement("p")
      p.className = "lbl"
      p.textContent = pre.dataset.label
      box.append(p)
    }
    const wrap = document.createElement("div")
    wrap.className = "codewrap"
    wrap.append(pre)
    box.append(wrap)
    const b = document.createElement("button")
    b.type = "button"
    b.className = "copy"
    b.textContent = "Copy"
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pre.innerText.replace(/\n$/, ""))
        b.textContent = "Copied"
      } catch {
        b.textContent = "Select to copy"
      }
      setTimeout(() => (b.textContent = "Copy"), 1600)
    })
    wrap.append(b)
    const code = pre.querySelector("code")
    if (code) {
      try {
        hljs.highlightElement(code)
      } catch {
        /* unknown language: leave plain */
      }
    }
  })
  root.querySelectorAll("p").forEach((p) => {
    const c = p.children[0]
    if (p.children.length === 1 && c.tagName === "CODE" && p.textContent?.trim() === c.textContent?.trim()) p.classList.add("prompt")
  })
  root.querySelectorAll("figure.fig > svg").forEach((svg) => {
    const w = document.createElement("div")
    w.className = "figscroll"
    svg.replaceWith(w)
    w.append(svg)
    const hint = document.createElement("p")
    hint.className = "fighint"
    hint.textContent = "Swipe sideways to see the whole diagram"
    w.after(hint)
  })
  root.querySelectorAll<HTMLAnchorElement>("a[href^='http']").forEach((a) => {
    a.target = "_blank"
    a.rel = "noopener noreferrer"
    a.classList.add("ext")
  })
  root.querySelectorAll("table").forEach((t) => {
    if (t.parentElement?.classList.contains("tw")) return
    const w = document.createElement("div")
    w.className = "tw"
    t.replaceWith(w)
    w.append(t)
  })
  const heads: Heading[] = []
  root.querySelectorAll<HTMLHeadingElement>(":scope > h2").forEach((h, i) => {
    h.id = `s${i + 1}`
    heads.push({ id: h.id, text: h.textContent ?? "" })
  })
  return heads
}

/** Loads one lesson section from its module file and renders it with the course's lesson styles. */
export function LessonBody({ id, onHeadings }: { id: string; onHeadings?: (h: Heading[]) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<"loading" | "ok" | "error">("loading")
  useEffect(() => {
    let live = true
    setState("loading")
    load(fileFor(id))
      .then((doc) => {
        if (!live || !ref.current) return
        const sec = doc.getElementById(id)
        ref.current.innerHTML = sec ? sec.innerHTML : "<p>This lesson hasn't been written yet.</p>"
        onHeadings?.(enhance(ref.current))
        setState("ok")
      })
      .catch(() => live && setState("error"))
    return () => {
      live = false
    }
  }, [id, onHeadings])
  return (
    <>
      {state === "loading" ? (
        <div className="space-y-3" aria-label="Loading lesson">
          {[92, 100, 85, 96, 70].map((w, i) => (
            <div key={i} className="h-4 animate-pulse rounded bg-muted" style={{ width: w + "%" }} />
          ))}
        </div>
      ) : null}
      {state === "error" ? <p className="text-muted-foreground">The lesson couldn't load. Reload the page and try again.</p> : null}
      <div ref={ref} className="lesson" hidden={state !== "ok"} />
    </>
  )
}
