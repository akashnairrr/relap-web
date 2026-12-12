# Strategy what-if simulator: website (private)

Next.js site for the strategy what-if simulator. It talks to the FastAPI backend in `f1-strategy-simulator`; the browser calls `/api/...` on this site and Next forwards it to the backend.

## Run it

```bash
npm install
cp .env.example .env.local      # Windows: copy .env.example .env.local
npm run dev                     # http://localhost:3000
```

`API_URL` in `.env.local` is where the backend runs (default `http://localhost:8000`). Start the backend first; set `SHOW_DEMO=1` there to see the made-up demo race.

## Pages

- `/` picks a season and race. Seasons start at 2018, because older races have no lap-by-lap tyre data, and the page says so.
- `/race/[season]/[round]` picks a driver, edits their stints (compound and pit lap, add or remove a stop), and shows the summary, the position chart, time against the real race, the final order, a lap-by-lap table and the confidence notes.
