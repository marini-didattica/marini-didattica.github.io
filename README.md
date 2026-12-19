# marini-didattica.github.io

Main didactic site for Marini didattica, built as a small Vite + vanilla
TypeScript single-page application in the didattica.mattia-marini look.

Routes:

- `/` — index of classes and material
- `/prime`, `/seconde`, `/olimpiadi` — dispense module cards and extra material
- `/area-riservata/` — access code form forwarded to the materiale site

Lesson cards whose Slidev deck has a matching dispense module are replaced by
dispense module cards styled like the landing-page cards. Each card opens the
module on the dispense site and keeps links to the legacy slides and to the
conceptual-map (reduced) view:

- module: `https://dispense.didattica.mattia-marini.com/<track>/<deck>/?v=2`
- map: `https://dispense.didattica.mattia-marini.com/<track>/<deck>/mappa/?v=2`

Remaining non-dispense cards (PDFs, simulations and other extra files) use the
same landing-card style with a `MISC` indicator and open the original file.

The module index mirrored from the dispense content build lives in
`src/data/dispense.ts`.

## Development

```sh
bun install
bun run dev       # Vite dev server
bun run build     # tsc --noEmit && vite build -> dist/
bun run preview   # preview dist/
```

## Deployment

Deployed to Cloudflare Pages (`marini-didattica-site`) by
`.github/workflows/deploy.yml`. `public/_redirects` provides the SPA fallback
for client-side routes.
