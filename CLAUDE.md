# erp-prototype-discuss

Clickable UI prototype of a business management system (possibly growing into an ERP), made as material for
discussion. **No backend**: every screen uses static mock data in the repo. It is deployed as a static-friendly
Next.js app on Netlify or Vercel (decided later by the owner).

Stack: Next.js (App Router, TypeScript), Tailwind CSS 4, shadcn/ui (preset `b5cR4ZBCa`, style `base-nova`, Base UI,
Remix Icon), Bun. `AGENTS.md` (written by Next.js) is binding too: this Next.js version differs from older training
data, so read `node_modules/next/dist/docs/` before using an API you are unsure of.

## Commands

```
bun install          # setup
bun run dev          # dev server (http://localhost:3000)
bun run typecheck    # tsc --noEmit
bun run lint         # eslint
bun run build        # production build
bunx shadcn@latest add <component>
```

`bun run typecheck`, `bun run lint` and `bun run build` must pass before a PR.

## Rules

- Prototype only: no API routes that store data, no database, no auth provider, no secrets, no `.env*` values in code.
  State that must survive a reload may use `localStorage`, clearly marked as prototype behaviour.
- Mock data lives in `lib/mock/` as typed TypeScript modules. Use invented names (people, companies, products); never
  real customer or personal data.
- UI components come from shadcn (`components/ui`, added with the CLI); do not hand-copy component code from other
  projects. Keep the preset's tokens in `app/globals.css`; no hard-coded colours.
- Screens are in Indonesian (the discussion audience), code, comments, commits and PRs in English.
- Every screen must work at 360 px and 1280 px wide, in light and dark mode.
- Branches: task branches start from `develop` and PRs go into `develop`; `main` is the version shown in discussions.
  Only the owner merges; agents never push to `develop` or `main`.

## Pull request description

```
## Summary
What changed and why, in 2–4 plain sentences.

## Screens
Which screens/flows changed, with 360 px and 1280 px screenshots (light and dark) attached to the PR or listed by path
outside the repo. Never commit screenshots.

## Discussion points
Open questions or choices this prototype is meant to raise.

## How it was checked
bun run typecheck / lint / build results.
```
