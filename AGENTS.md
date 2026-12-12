# ReLap web: notes for coding agents

Next.js 16 (App Router) site for ReLap, an F1 tyre and pit strategy what-if simulator. It talks to the FastAPI backend in `relap-api`. pnpm, Node 22, TypeScript strict.

## Commands

- `pnpm install` (CI uses `--frozen-lockfile`)
- `pnpm dev`: site on :3000 (backend on :8000, see `.env.example`)
- `pnpm check-types`, `pnpm lint`, `pnpm prettier`, `pnpm format`
- `pnpm test` (Jest), `pnpm e2e:smoke` (Playwright, needs the backend with the demo race)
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
