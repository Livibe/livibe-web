# Livibe website

Company website for [livibe.co](https://www.livibe.co). Built with Next.js 16 (App Router, static export), React 19, Tailwind CSS 4 and Framer Motion.

## Requirements

- Node.js 26 LTS (`nvm use` reads `.nvmrc`)
- Yarn 1 (`packageManager` in `package.json`)

## Commands

```bash
yarn install
yarn dev      # local dev server at http://localhost:3000
yarn build    # static export to ./out
yarn lint     # ESLint
yarn format   # Prettier (sorts Tailwind classes)
```

## Deployment

Hosted on Cloudflare (Workers static assets, see `wrangler.jsonc`). Every push to `main` builds with `yarn run build` and deploys `./out` via `npx wrangler deploy`.

The site is fully static: no API routes or server code. The contact form opens the visitor's email app (`mailto:`).

## Structure

- `src/app/` pages, layout, sitemap
- `src/components/` page sections and shared UI
- `src/data/project.js` project list shown on the home and projects pages
- `public/` images (the showcase video is embedded from YouTube; keep any self-hosted file under Cloudflare's 25 MB limit)
