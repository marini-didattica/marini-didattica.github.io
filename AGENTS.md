# Development

## Setup

```sh
bun install
```

Typst 0.15 must be available as `typst` on the PATH for the PDF build (set
`TYPST` to override the binary). The deploy workflow installs it with
`typst-community/setup-typst`.

## Commands

- `bun run dev` — regenerate content, maps and PDFs, then start Vite.
- `bun run content:build` — validate/compile MDX into `src/data/content.json`
  and regenerate `src/data/module-maps.ts`.
- `bun run pdf:build` — compile every deck to a Typst PDF in `public/pdf/`.
- `bun run build` — content + maps + PDF build, `tsc --noEmit`, and production
  build in `dist/`.
- `bun run preview` — preview the production build.

When starting a dev server as an agent, use background mode and stop it when
done. Do not commit generated `dist/` or `public/pdf/`.

## Architecture

- Vite + vanilla TypeScript SPA. The dashboard is the only home page (`/`).
- Class pages live at `/prime`, `/seconde`, `/olimpiadi`; dispense module
  readers live under `/prime/<deck>/`, `/seconde/<deck>/`, `/olimpiadi/<deck>/`
  and `/extra/vscode-web/`, with map views at `/<module>/mappa/`.
- `scripts/lib/source.mjs` parses each MDX deck once into the shared document
  structure (preamble -> sections -> groups -> AST nodes).
- `scripts/build-content.mjs` converts the shared AST to the normalized JSON
  tree used by the reader (`modules -> sections -> lead/groups -> blocks`).
- `scripts/build-maps.mjs` derives the conceptual maps from `content.json`;
  `src/data/python-idiomatico-map.ts` remains hand-curated for Prime and
  Seconde → Python idiomatico. Cheatsheet decks (`cheatsheet-N.mdx`) are
  rendered by the reader but excluded from concept maps.
- `scripts/build-pdfs.mjs` + `scripts/typst/dispensa.typ` render the same AST
  as Typst and compile one PDF per deck at `public/pdf/<module>.pdf`. Only the
  reading-page content is exported (no Mappa concettuale). JSX components not
  in `PDF_STATIC_COMPONENTS` (`Collapse`) are treated as interactive and
  omitted entirely from PDFs.
- `src/lib/app.ts` owns routing, the dashboard/class cards, header/footer,
  settings panel and event handlers. `src/lib/reader.ts` renders the module
  reader, map views and cheatsheet pages and binds their scroll/map/search
  interactions; `src/lib/search.ts` implements the page-local search bar.
- `src/lib/settings.ts` stores theme/font/size/spacing/align in the shared
  `didattica-settings` cookie/localStorage contract; layout is local
  (`didattica-dispense-layout`, default `column`).
- The brand mark and favicon follow the route: dashboard grid (`/favicon.svg`)
  on dashboard/class pages, book (`/favicon-dispense.svg`) on module readers,
  map nodes (`/favicon-mappa.svg`) on `/mappa/` pages.
- `src/data/dashboard.ts` holds the authored dashboard sections and material
  cards; legacy Slidev URLs are matched to compiled content modules by path.

## Content structure

The content is a compact study outline, not a transcript of the slides.

- Each module must have 3–6 main sections (`##`), grouped by concept.
- Start immediately after the frontmatter with the first `##` section; no
  preamble.
- At the top of each section keep only the essential idea (short lead and/or
  2–5 key bullets). Move details under 2–4 `###` subsections and into
  `<Collapse title="...">...</Collapse>` blocks.
- Use default boxed collapses for examples/reference/code and
  `variant="plain"` for explanatory blocks.
- Only `<Collapse>` is allowed as JSX today. No imports, raw HTML wrappers or
  per-deck scripts. New JSX components are omitted from PDFs by default; add
  them to `PDF_STATIC_COMPONENTS` in `scripts/build-pdfs.mjs` only if they are
  static, print-safe content.
- Keep Italian prose/terminology; convert math as `$...$` / `$$...$$`; images
  go under `public/` and are referenced root-relative (e.g. `/vscode-web/01.png`).

## Workflow

1. Edit MDX in `src/content/docs/`.
2. Run `bun run build` (regenerates `content.json`, `module-maps.ts` and PDFs).
3. Do not hand-edit generated `content.json` or `module-maps.ts`; replace the
   stale upstream mirror by editing content and rebuilding.

## Deployment

Pushing `main` deploys `dist/` to the `marini-didattica-site` Cloudflare Pages
project. `public/_redirects` provides the SPA fallback. The deploy workflow
also purges the merged site routes and PDFs from the Cloudflare cache using
`CLOUDFLARE_CACHE_PURGE_TOKEN`.

The old `dispense.didattica.mattia-marini.com` site is retired in favour of
this repository; it redirects to the same paths on
`didattica.mattia-marini.com`. The `redirect/` directory and
`.github/workflows/redirect-pages.yml` must stay for the legacy
`marini-didattica.github.io` redirect.
