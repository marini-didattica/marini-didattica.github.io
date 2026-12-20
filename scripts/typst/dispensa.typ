// Shared Typst layout for the PDF editions of the dispense.
//
// The website keeps its dark, interactive presentation; the PDF is a clean
// print-oriented handout generated from the same MDX source.

#let palette = (
  ink: rgb("#211f1c"),
  muted: rgb("#6f6a63"),
  rule: rgb("#d8d2c8"),
  accent: rgb("#8a1730"),
  tint: rgb("#f7f3ec"),
  code-bg: rgb("#f4f5f7"),
  code-rule: rgb("#dcd7cf"),
)

#let font-body = "Libertinus Serif"
#let font-display = "New Computer Modern Sans"
#let font-mono = "DejaVu Sans Mono"

#let tones = (
  note: (rgb("#a86508"), rgb("#fdf3e2")),
  warn: (rgb("#a12a1f"), rgb("#fbeae8")),
  idea: (palette.accent, palette.tint),
  example: (rgb("#2c46b8"), rgb("#eef3fd")),
  info: (rgb("#2c6e49"), rgb("#eef7f0")),
  quote: (palette.muted, rgb("#f7f5f1")),
)

#let callout(label, tone: "quote", body) = {
  let colors = if tone in tones { tones.at(tone) } else { tones.quote }
  block(
    width: 100%,
    breakable: true,
    fill: colors.at(1),
    stroke: (left: 2.4pt + colors.at(0)),
    radius: (top-right: 2pt, bottom-right: 2pt),
    inset: (x: 10pt, y: 8pt),
    above: 0.8em,
    below: 0.8em,
  )[#if label != none [
      #text(font: font-display, weight: "bold", size: 8.4pt, fill: colors.at(0))[#label]
      #v(0.35em)
    ]#body]
}

#let codice(lang, code) = block(
  width: 100%,
  breakable: true,
  fill: palette.code-bg,
  stroke: 0.5pt + palette.code-rule,
  radius: 2pt,
  inset: (x: 10pt, y: 8pt),
  above: 0.8em,
  below: 0.8em,
)[
  #text(
    font: font-display,
    weight: "bold",
    size: 7pt,
    fill: palette.muted,
    tracking: 0.06em,
  )[#upper(if lang == "text" { "testo" } else { lang })]
  #v(0.3em)
  #set text(font: font-mono, size: 8pt)
  #if lang == "text" { raw(code, block: true) } else { raw(code, lang: lang, block: true) }
]

#let approfondimento(title, body) = block(
  width: 100%,
  breakable: true,
  stroke: 0.5pt + palette.code-rule,
  radius: 2pt,
  above: 0.8em,
  below: 0.8em,
)[
  #block(
    width: 100%,
    fill: palette.tint,
    inset: (x: 9pt, y: 5pt),
    stroke: (bottom: 0.5pt + palette.rule),
  )[#text(font: font-display, weight: "bold", size: 9.8pt, fill: palette.ink)[#title]]
  #block(width: 100%, inset: (x: 9pt, y: 8pt), breakable: true)[#body]
]

#let dispensa(
  title: "",
  summary: "",
  kicker: "",
  meta: "",
  body,
) = {
  set document(title: title, author: "Marini didattica")
  set page(
    paper: "a4",
    margin: (x: 2.2cm, top: 2cm, bottom: 2.4cm),
    footer-descent: 0.9cm,
    footer: context grid(
      columns: (1fr, auto),
      align: (left, right),
      text(font: font-display, size: 7.4pt, fill: palette.muted)[Marini didattica · Dispense],
      text(font: font-display, size: 7.4pt, fill: palette.muted)[#counter(page).display()],
    ),
  )
  set text(font: font-body, size: 10.2pt, lang: "it", region: "IT", fill: palette.ink)
  set par(justify: true, leading: 0.72em, spacing: 0.82em)
  set list(indent: 0.2em, body-indent: 0.45em, spacing: 0.55em)
  set enum(indent: 0.2em, body-indent: 0.45em, spacing: 0.55em)
  set table(stroke: 0.45pt + palette.rule, inset: 5pt)

  show raw.where(block: false): it => box(
    fill: palette.tint,
    inset: (x: 2.4pt, y: 0.3pt),
    outset: (y: 1.4pt),
    radius: 1.5pt,
    text(font: font-mono, size: 0.86em)[#it],
  )
  show link: set text(fill: palette.accent)

  show heading.where(level: 1): set text(
    font: font-display,
    size: 15.5pt,
    weight: "bold",
    fill: palette.ink,
  )
  show heading.where(level: 1): set block(above: 1.3em, below: 0.8em)
  show heading.where(level: 2): set text(
    font: font-display,
    size: 12pt,
    weight: "bold",
    fill: palette.accent,
  )
  show heading.where(level: 2): set block(above: 1.15em, below: 0.55em)
  show heading.where(level: 3): set text(
    font: font-display,
    size: 10.3pt,
    weight: "bold",
    fill: palette.ink,
  )
  show heading.where(level: 3): set block(above: 0.95em, below: 0.4em)
  show heading.where(level: 4): set text(
    font: font-display,
    size: 9.6pt,
    weight: "bold",
    fill: palette.ink,
  )
  show heading.where(level: 4): set block(above: 0.85em, below: 0.35em)
  show heading.where(level: 5): set text(
    font: font-display,
    size: 9pt,
    weight: "bold",
    fill: palette.muted,
  )

  show outline.entry: set text(size: 9.2pt)

  block(width: 100%, below: 1.3em)[
    #if kicker != "" [
      #text(
        font: font-display,
        size: 7.8pt,
        weight: "bold",
        fill: palette.accent,
        tracking: 0.08em,
      )[#upper(kicker)]
      #v(0.45em)
    ]
    #text(font: font-display, size: 24pt, weight: "bold", fill: palette.ink)[#title]
    #if summary != "" [
      #v(0.55em)
      #text(size: 11pt, fill: palette.muted)[#summary]
    ]
    #if meta != "" [
      #v(0.75em)
      #text(font: font-display, size: 8pt, fill: palette.muted)[#meta]
    ]
    #v(0.95em)
    #line(length: 100%, stroke: 0.8pt + palette.rule)
  ]

  outline(title: [Indice], depth: 2, indent: auto)
  pagebreak(weak: true)
  body
}
