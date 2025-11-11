## Quick context

- This is a Next.js (App Router) project (Next 16, React 19) using the `app/` directory (see `src/app/layout.tsx`).
- Database layer: Prisma with schema at `prisma/schema.prisma`. Prisma client is generated to `generated/prisma`.
- UI: Tailwind + many Radix UI primitives under `src/components/ui/*`. Global CSS at `src/app/globals.css`.

## What an AI coding agent should know before editing

- Project entry / layout: `src/app/layout.tsx` wraps the app with `StackProvider` (from `src/stack`) and `ThemeProvider` (see `src/components/theme-provider.tsx`). Keep server/client boundaries correct when moving code in/out of `app/` and `components/`.
- Server data layer: Use the generated Prisma client in `generated/prisma/client.ts`. Server-only code (DB access, secrets) belongs in server contexts (server actions, API routes). Example location for actions: `src/actions/*.ts`.
- Env & DB: `DATABASE_URL` in the environment; the repo provides a convenience script `npm run prisma:push` that runs `dotenv -e .env -- npx prisma db push` (see `package.json`).

## Key workflows and commands

- Dev server: `npm run dev` (starts Next dev on :3000).
- Build: `npm run build` then `npm run start` to run production build.
- Push Prisma schema to DB (development): `npm run prisma:push` — this uses `.env` via `dotenv` so prefer providing a `.env` file locally.

## Project-specific conventions and patterns

- Path alias: import paths use `@/...` to reference `src` files (e.g. `@/components/Navbar`). Follow existing imports for consistency.
- UI primitives: Reusable UI components live under `src/components/ui/` and follow small, focused exports (e.g. `button.tsx`, `input.tsx`). Prefer composing these primitives over adding global CSS classes.
- Theme handling: `src/components/theme-provider.tsx` wraps `next-themes` and is used in `layout.tsx`. When editing theme behavior, change that file or `layout.tsx`.
- Stack/observability: `src/stack/client.tsx` and `src/stack/server.tsx` configure the `StackProvider`. Keep instrumentation calls on the correct side (client vs server).
- Actions: The `src/actions/` folder is used for encapsulating business logic (e.g. material/user actions). These are server-side utilities; place DB queries and mutations here and export small functions.

## Integration points and external deps

- Prisma (devDependency): schema at `prisma/schema.prisma`, generator output `generated/prisma` — always run codegen if schema changes.
- Next-themes for theme switching; radixes + many UI libs used — prefer existing components in `src/components/ui`.
- `@stackframe/stack` is used for stack/telemetry (`src/stack/*`). Be careful when importing stack utilities in server code.

## Where to look for examples

- Root layout & providers: `src/app/layout.tsx`
- Theme wrapper: `src/components/theme-provider.tsx`
- Database schema: `prisma/schema.prisma`
- Generated Prisma client: `generated/prisma/client.ts`
- Actions pattern (place business logic here): `src/actions/` (e.g. `material.action.ts` — currently empty; follow this folder for future actions)

## Small, practical rules for edits

- Preserve server/client boundary: UI components and hooks -> client; DB access -> server/actions or server components. If moving a file, ensure `"use client"` is present for client-only code.
- Use the generated Prisma client import path from `generated/prisma` (do not instantiate new Prisma clients in multiple files).
- When changing env or Prisma schema, mention to run `npm run prisma:push` and regenerate clients if necessary.
- Follow existing import alias style (`@/...`) and file naming (kebab-case for `ui` components like `button.tsx`).

## If you get stuck or need to change architecture

- Check `package.json` scripts and `prisma/schema.prisma` first.
- Inspect `src/app/layout.tsx` to understand provider order (StackProvider → StackTheme → ThemeProvider) before moving provider code.

---

If anything here is unclear or you'd like more examples (e.g., sample action that uses Prisma, or a short guide for adding a UI primitive), tell me which section to expand and I'll iterate.
