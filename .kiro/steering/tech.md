# Tech steering: Focus Familiar

## Stack
- Vite + React 19 + TypeScript (strict).
- No UI framework. Hand-written CSS in `src/index.css`.
- No backend and no runtime dependencies beyond React.
- The ghost is a hand-drawn inline SVG in `src/components/Ghost.tsx`.
- Sound is a short WebAudio chime built in code. No audio files.

## Commands
- `npm install` installs dependencies.
- `npm run dev` starts the dev server.
- `npm run build` runs `tsc -b` and then `vite build`. It must pass
  before any commit or deploy.
- `npm run preview` serves the production build locally.

## Conventions
- TypeScript strict mode. No `any` without a comment explaining why.
- State that must survive a reload lives in localStorage under the key
  `focus-familiar-v1`. See `src/lib/store.ts` for the schema.
- Time is kept in seconds. Display format is `MM:SS`.
- Timer phase changes happen in one effect in `App.tsx` so there is a
  single place where a session is recorded and a treat is earned.
- Keep components small: one job per file.

## Deploy
- Static build output in `dist/`. Deploy to Cloudflare Pages.
- The repo must keep `/.kiro` at the root and must NOT list it in
  `.gitignore`. Excluding it disqualifies the Kiroween entry.
