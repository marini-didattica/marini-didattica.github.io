# marini-didattica.github.io

Main didactic site for Marini didattica, built as a small Vite + vanilla
TypeScript single-page application in the didattica.mattia-marini look.

Routes:

- `/` — index of classes and material
- `/prime`, `/seconde`, `/olimpiadi` — slide decks and extra material
- `/area-riservata/` — access code form forwarded to the materiale site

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
