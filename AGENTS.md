# ReLap web: notes for coding agents

Next.js 16 (App Router) site for ReLap, an F1 tyre and pit strategy what-if simulator. It talks to the FastAPI backend in `relap-api`. pnpm, Node 22, TypeScript strict.

## Commands

- `pnpm install` (CI uses `--frozen-lockfile`)
- `pnpm dev`: site on :3000 (backend on :8000, see `.env.example`)
- `pnpm check-types`, `pnpm lint`, `pnpm prettier`, `pnpm format`
- `pnpm test` (Jest), `pnpm e2e:smoke` (Playwright, needs the backend with a race loaded)
- `pnpm make-ts-schema:relap`: regenerate `src/types/api_relap.d.ts` from the running backend's OpenAPI

## Layout

- **src/app/**: routes only. Pages are thin and render a section.
- **src/sections/**: page-level client components that wire hooks, stores and components.
- **src/components/**: presentational components, grouped by area (race, charts, results).
- **src/hooks/useRelapQueries.ts**: every API call, through TanStack Query.
- **src/lib/apiClient.ts**: the typed `openapi-fetch` client. **src/contexts/**: providers.
- **src/stores/**: zustand stores. **src/utils/**: pure helpers, unit tested.
- **src/types/**: `api_relap.d.ts` is generated, never edited by hand; `relap.ts` holds aliases.
- **env.ts**: typed env via `@t3-oss/env-nextjs`. Read env only from `~/env`, never `process.env` (ESLint enforces it).

## Rules

- No `eslint-disable` or `@ts-ignore` to get green: fix the code.
- API shapes come from the generated types, not hand-written interfaces.
- Tailwind is loaded for theme and utilities only (no preflight), so existing CSS keeps its look.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

- `pnpm check-types` uses `tsconfig.typecheck.json`, which leaves out `.next/`. `next dev` writes route types there that don't pass the strict unused-variable checks, and it adds them back to `tsconfig.json` on its own.
