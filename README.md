# ReLap: website (private)

Next.js site for ReLap, the F1 strategy what-if simulator. It talks to the FastAPI backend in `relap-api`: the browser calls `/api/...` on this site and Next forwards it to the backend.

## Run it

```bash
pnpm install
cp .env.example .env.local      # Windows: copy .env.example .env.local
pnpm dev                        # http://localhost:3000
```

`API_URL` in `.env.local` is where the backend runs (default `http://localhost:8000`). Start the backend first, with at least one race loaded.

## Checks

```bash
pnpm check-types && pnpm lint && pnpm prettier && pnpm test
pnpm e2e:smoke                  # needs the backend running with at least one race loaded
```

Husky runs lint-staged on commit and type checks plus related tests on push. CI runs types, lint, Jest and a build.

## Pages

- `/` picks a season and race, opening on the latest season with a race ready. Seasons start at 2018, because older races have no lap-by-lap tyre data, and the page says so.
- `/race/[season]/[round]` picks a driver, edits their stints (compound and pit lap, add or remove a stop), and shows the summary, the position chart, time against the real race, the final order, a lap-by-lap table and the confidence notes.
