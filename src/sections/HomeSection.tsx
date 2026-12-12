"use client"

import Link from "next/link"
import { useMemo, useState } from "react"

import { Wordmark } from "@/components/brand/Wordmark"
import { RacePreview } from "@/components/home/RacePreview"
import { SavedWhatIfs } from "@/components/home/SavedWhatIfs"
import { SeasonScrubber } from "@/components/home/SeasonScrubber"
import { useRaces, useSeasons } from "@/hooks/useRelapQueries"
import { raceKey, useSavedStore } from "@/stores/savedStore"
import type { RaceSummary } from "@/types/relap"
import { shortDate } from "@/utils/format"

const DEMO = 0

/**
 * Home: slide through a season to preview a race and start a what-if in one tap, pick up a saved one, or use
 * the full list below. Choosing a race goes straight to its what-if page.
 */
export function HomeSection() {
  const seasonsQuery = useSeasons()
  const seasons = seasonsQuery.data
  const [picked, setPicked] = useState<number | null>(null)
  // Until someone picks a season, start on the newest one and step back past seasons with no races yet.
  const [skip, setSkip] = useState(0)
  const options = useMemo(() => [...(seasons?.seasons ?? []), ...(seasons?.demo ? [DEMO] : [])], [seasons])
  const season = picked ?? options[Math.min(skip, Math.max(options.length - 1, 0))] ?? null
  const racesQuery = useRaces(season)
  const races = racesQuery.data?.races
  const [query, setQuery] = useState("")
  const [sel, setSel] = useState<{ season: number; index: number } | null>(null)
  const saved = useSavedStore((s) => s.byRace)

  if (picked === null && races && races.length === 0 && skip < options.length - 1) setSkip(skip + 1)

  const list = races ?? []
  // The scrubber starts on the latest race that's ready to play with.
  const latestReady = list.reduce((best, r, i) => (r.available ? i : best), list.length - 1)
  const index = sel && sel.season === season ? Math.min(sel.index, list.length - 1) : latestReady
  const current = list[index]
  const select = (i: number) => season !== null && setSel({ season, index: i })

  const q = query.trim().toLowerCase()
  const shown = list.filter(
    (r) => !q || [r.event_name, r.location, r.country].some((x) => x?.toLowerCase().includes(q))
  )
  const ready = list.filter((r) => r.available).length
  const error = seasonsQuery.error ?? racesQuery.error

  return (
    <>
      <header className="appbar">
        <Link href="/" aria-label="ReLap home">
          <Wordmark />
        </Link>
        <span style={{ flex: 1 }} />
        <label className="season-pick">
          <span className="vh">Season</span>
          <span className="select">
            <select
              value={season ?? ""}
              onChange={(e) => {
                setPicked(Number(e.target.value))
                setQuery("")
              }}
            >
              {options.map((s) => (
                <option key={s} value={s}>
                  {s === DEMO ? "Demo race" : s}
                </option>
              ))}
            </select>
          </span>
        </label>
      </header>

      <div className="home">
        <div className="stack">
          <section className="hero">
            <h1 className="pitch">Change one call. See the race again.</h1>
            <p className="muted" style={{ margin: 0 }}>
              Slide through the season, then try a different pit call for the winner or anyone else.
            </p>
            {races && <SeasonScrubber races={list} index={index} onChange={select} />}
          </section>

          {error && <p className="error">Couldn&apos;t reach the simulator: {error.message}</p>}
          {!races && !error && <div className="preview skeleton" aria-label="Loading races" />}
          {races && races.length === 0 && (
            <p className="muted">No races listed for this season yet. They appear once the data step has run for it.</p>
          )}
          {current && <RacePreview race={current} />}
        </div>

        <div className="stack">
          <SavedWhatIfs />

          {races && races.length > 0 && (
            <section className="panel" aria-labelledby="all-h">
              <div className="listhead">
                <h2 id="all-h" className="section-title" style={{ margin: 0 }}>
                  {season === DEMO ? "Demo race" : `All ${season} races`}
                </h2>
                <span className="small muted" aria-live="polite">
                  {q ? `${shown.length} of ${list.length}` : `${ready} of ${list.length} ready`}
                </span>
              </div>
              {list.length > 4 && (
                <label className="field" style={{ marginBottom: 10 }}>
                  <span className="vh">Find a race</span>
                  <input
                    type="search"
                    value={query}
                    placeholder="Find a race by name or place"
                    autoComplete="off"
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
              )}
              {shown.length === 0 && <p className="muted">No race matches “{query}”.</p>}
              <ul className="races">
                {shown.map((r) => (
                  <RaceRow
                    key={`${r.season}-${r.round}`}
                    race={r}
                    saved={saved[raceKey(r.season, r.round)]?.length ?? 0}
                    current={r === current}
                    onPreview={() => select(list.indexOf(r))}
                  />
                ))}
              </ul>
            </section>
          )}

          {seasons?.note && <p className="note">{seasons.note}</p>}
        </div>
      </div>
    </>
  )
}

/** A ready race opens its what-if page. One that isn't processed moves the preview to it, which says why. */
function RaceRow({
  race: r,
  saved,
  current,
  onPreview,
}: {
  race: RaceSummary
  saved: number
  current: boolean
  onPreview: () => void
}) {
  const body = (
    <>
      <span className="rd" aria-hidden="true">
        {r.is_demo ? "D" : r.round}
      </span>
      <span className="nm">
        {!r.is_demo && <span className="vh">Round {r.round}, </span>}
        <b>
          {r.event_name}
          {saved > 0 && <span className="sv">{saved} saved</span>}
        </b>
        <span className="small muted">
          {r.is_demo ? "A made-up race" : [r.location, shortDate(r.race_date)].filter(Boolean).join(" · ")}
          {!r.available && " · Not processed yet"}
        </span>
      </span>
      <span className="cv" aria-hidden="true">
        ›
      </span>
    </>
  )
  return (
    <li>
      {r.available ? (
        <Link href={`/race/${r.season}/${r.round}`} className={`race-row ${current ? "on" : ""}`}>
          {body}
        </Link>
      ) : (
        <button type="button" className={`race-row off ${current ? "on" : ""}`} onClick={onPreview}>
          {body}
        </button>
      )}
    </li>
  )
}
