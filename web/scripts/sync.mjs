// Copies course sources (../content, ../videos.js, ../data) into the app and builds the search index.
import fs from "node:fs"
import path from "node:path"
import vm from "node:vm"

const root = path.resolve(import.meta.dirname, "..", "..")
const web = path.resolve(import.meta.dirname, "..")
const out = (p) => path.join(web, p)
fs.mkdirSync(out("public/content"), { recursive: true })
fs.mkdirSync(out("src/data/gen"), { recursive: true })

// course structure
const ctx = { window: {} }
vm.runInNewContext(fs.readFileSync(path.join(root, "course.js"), "utf8"), ctx)
vm.runInNewContext(fs.readFileSync(path.join(root, "videos.js"), "utf8"), ctx)
const course = ctx.window.COURSE
fs.writeFileSync(out("src/data/gen/course.json"), JSON.stringify(course, null, 1))
fs.writeFileSync(out("src/data/gen/videos.json"), JSON.stringify(ctx.window.VIDEOS, null, 1))

// extras (deep dive), illustrations and resources: merge every data/extras*.json, data/illustrations*.json, data/resources*.json
const dataDir = path.join(root, "data")
const dataFiles = fs.existsSync(dataDir) ? fs.readdirSync(dataDir).sort() : []
const readJson = (f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), "utf8"))
const extras = {}
for (const f of dataFiles.filter((f) => /^extras.*\.json$/.test(f))) Object.assign(extras, readJson(f))
fs.writeFileSync(out("src/data/gen/extras.json"), JSON.stringify(extras, null, 1))

// quiz guard: if the right answer is usually the longest option, learners can pass by guessing
{
  const qs = Object.values(extras).flatMap((m) => m.quiz ?? [])
  const bad = qs.filter((q) => q.answer < 0 || q.answer >= q.options.length)
  if (bad.length) throw new Error(`quiz answer index out of range: ${bad.map((q) => q.q.slice(0, 50)).join(" | ")}`)
  const longest = qs.filter((q) => q.options[q.answer].length === Math.max(...q.options.map((o) => o.length))).length
  if (qs.length && longest / qs.length > 0.4)
    throw new Error(`quiz: the correct option is the longest in ${longest} of ${qs.length} questions; balance the option lengths (limit 40%)`)
}
const resources = { lessons: {}, directory: [] }
for (const f of dataFiles.filter((f) => /^resources.*\.json$/.test(f))) {
  const r = readJson(f)
  for (const [id, links] of Object.entries(r.lessons ?? {})) {
    const have = resources.lessons[id] ?? []
    resources.lessons[id] = [...have, ...links.filter((l) => !have.some((h) => h.url === l.url))].slice(0, 6)
  }
  resources.directory.push(...(r.directory ?? []))
}
fs.writeFileSync(out("src/data/gen/resources.json"), JSON.stringify(resources, null, 1))
const il = path.join(dataDir, "illustrations.ts")
let ilSrc = fs.existsSync(il) ? fs.readFileSync(il, "utf8") : "export const illustrations: Record<string, string> = {}\n"
const extraIl = {}
for (const f of dataFiles.filter((f) => /^illustrations-.*\.json$/.test(f))) Object.assign(extraIl, readJson(f))
ilSrc += `\nObject.assign(illustrations, ${JSON.stringify(extraIl)})\n`
fs.writeFileSync(out("src/data/gen/illustrations.ts"), ilSrc)

// lesson content + search index
const strip = (h) =>
  h.replace(/<pre[\s\S]*?<\/pre>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim()
const index = []
const titles = {}
course.modules.forEach((m) => m.lessons.forEach(([id, t]) => (titles[id] = { t, m: m.id })))
titles.cheatsheet = { t: "Cheat sheet", m: "" }
for (const f of fs.readdirSync(path.join(root, "content"))) {
  if (!f.endsWith(".html")) continue
  const html = fs.readFileSync(path.join(root, "content", f), "utf8")
  fs.writeFileSync(out("public/content/" + f), html)
  for (const [, id, body] of html.matchAll(/<section id="([^"]+)">([\s\S]*?)<\/section>/g)) {
    if (!titles[id]) continue
    const heads = [...body.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((x) => strip(x[1]))
    index.push({ id, t: titles[id].t, m: titles[id].m, h: heads, x: strip(body) })
  }
}
fs.writeFileSync(out("public/search.json"), JSON.stringify(index))
console.log(`synced: ${index.length} lessons, ${Object.keys(extras).length} module extras, ${Object.keys(resources.lessons).length} lesson link sets, ${Object.keys(extraIl).length} extra illustrations`)
