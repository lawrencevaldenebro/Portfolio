# Lawrence Valdenebro: Cinematic Portfolio

React 19 · Vite 8 · TypeScript · GSAP 3.15 (ScrollTrigger, SplitText) · Lenis

## Requirements
- Node ≥ 20.19 (built with 24.20)
- FFmpeg on PATH (only for the asset scripts; not needed to build)

## Commands
| Command | What it does |
|---|---|
| `npm install` | install dependencies |
| `npm run dev` | dev server at http://localhost:5173 |
| `npm run build` | typecheck + production build to `dist/` |
| `npm run preview` | serve the production build |
| `npm run assets:placeholders` | create labelled FFmpeg placeholder videos/posters for anything missing |
| `npm run assets:check` | validate `public/` against `src/content/assets.json` |
| `npm run assets:manifest` | same, and regenerate `docs/ASSET_MANIFEST.md` |
| `npm run video:encode -- <preset> <in> <out>` | encode a master clip (`scrub-1080`, `scrub-720`, `loop-mobile`, `poster`) |

## Replacing a placeholder
1. Encode the master: `npm run video:encode -- scrub-1080 masters/hero.mov public/videos/hero.mp4`
2. Poster: `npm run video:encode -- poster public/videos/hero.mp4 public/posters/hero.webp`
3. Set that entry's `status` to `"final"` in `src/content/assets.json`, then run `npm run assets:manifest`.

## Structure
See `docs/PLAN.md` §4. Content and facts live in `src/content/`; motion setup in `src/lib/gsap.ts`
and `src/providers/MotionProvider.tsx`; every section uses `gsap.matchMedia()` with the
`MQ` queries (desktop / tablet / mobile / reduced motion).

## Deploy
Vercel picks up `vercel.json` (framework `vite`, output `dist`). Deployment happens in Stage 7.

## Deploy
Pushing to `main` deploys to Vercel (Vite preset, `npm run build` → `dist/`, set in `vercel.json`).
The old `/Lawrence-Valdenebro-Resume.pdf` link redirects to `/resume/Lawrence-Valdenebro-Resume.pdf`.
