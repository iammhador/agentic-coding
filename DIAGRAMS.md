# Diagram guide: in-lesson illustrations

Lessons get simple explanatory diagrams so a beginner can see each concept at a glance: boxes, arrows, layers, timelines. Each diagram is an inline SVG inside a `<figure class="fig">`, written straight into the lesson HTML in `content/mNN.html`.

## Markup

```html
<figure class="fig">
  <svg viewBox="0 0 680 260" role="img" aria-labelledby="fig-m3-1-t">
    <title id="fig-m3-1-t">Short description of the diagram for screen readers</title>
    <defs><marker id="arr-m3-1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--il-ink)"/></marker></defs>
    ... shapes and text ...
  </svg>
  <figcaption>One plain sentence saying what the reader should notice.</figcaption>
</figure>
```

- The width is always 680 (`viewBox="0 0 680 H"`), and the height H fits the content (usually 180–340).
- Every `id` must be unique across the whole course: suffix it with the lesson id (`arr-m3-1`, `fig-m3-1-t`).
- Colours: use ONLY these CSS variables, in `fill` and `stroke` attributes. The site sets them for light and dark themes.
  - `var(--il-surface)`: box fill
  - `var(--il-ink)`: outlines, arrows and main text
  - `var(--il-muted)`: secondary text, dashed guides and inactive parts
  - `var(--il-primary)`: the highlighted or active element (stroke, or fill with white text)
  - `var(--il-primary-soft)`: fill of highlighted boxes, with ink text
  - `var(--il-accent)`: at most one small warm touch (a "watch out" marker or a key number)
  - `var(--il-bg)`: soft background zones or lanes
- No hard-coded colours, except `#fff` for text sitting on a `var(--il-primary)` fill. No `<style>`, no filters, no images, no foreignObject, no scripts.
- Text: `<text>` elements with `font-size="14"` for labels, 12–13 for small notes and 16 (`font-weight="600"`) for a title row if needed. Don't set `font-family`, because the page font is inherited. Keep labels to 1–4 words, with at most about 6 words in any one line. Centre with `text-anchor="middle"` and `dominant-baseline="middle"`.
- Shapes: rounded rects (`rx="10"`), 1.5px strokes, arrows as lines or paths with `marker-end`. Leave at least 16px of clear space between elements and 12px at the edges. Nothing may overlap or be clipped.
- Style: clean, flat and calm, like a well-made technical explainer. Use one highlighted element at most, and 3–8 boxes is typical. Prefer a left-to-right flow, stacked layers or a simple loop.

## What makes a good diagram here

- It shows a mechanism or a structure the text explains: a flow, layers, precedence, before/after, a lifecycle, who talks to whom, what is inside or outside a boundary.
- It is accurate to the lesson text. Don't invent facts, file names, event names or numbers that the lesson doesn't state.
- It is not decoration and doesn't repeat a table that is already there.
- A single glance answers "what goes where, in what order".

## Placement

- Put it right after the paragraph that introduces the concept, usually under the first or second `<h2>`. Never inside `.try`, `.recap`, `.term` or a callout.
- Use at most one diagram per lesson. Skip lessons where a diagram adds nothing. Aim for at least two per module and roughly 60% of lessons overall.
- Don't change any existing lesson text. Only insert the figure.

## Checking

Render your figures in both themes before you finish. Use a preview HTML page with these variable values: light `--il-bg:#eef2ff --il-surface:#fff --il-ink:#1e293b --il-muted:#94a3b8 --il-primary:#2f5bea --il-primary-soft:#dbe4ff --il-accent:#f59e0b`, dark `--il-bg:#1e2740 --il-surface:#151b2e --il-ink:#e2e8f0 --il-muted:#64748b --il-primary:#6f93ff --il-primary-soft:#24345f --il-accent:#fbbf24`. Use a system sans-serif font and a 740px content width. Screenshot it with headless chromium and look at the screenshot. Fix any overlap, clipping, tiny or unreadable text, or misalignment. Also check that the lesson file still parses (python3 html.parser, balanced tags).
