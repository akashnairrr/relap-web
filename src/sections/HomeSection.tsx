"use client"

import Link from "next/link"
import { useMemo, useState } from "react"

import { Wordmark } from "@/components/brand/Wordmark"
import { useRaces, useSeasons } from "@/hooks/useRelapQueries"
import { raceKey, useSavedStore } from "@/stores/savedStore"
import type { RaceSummary } from "@/types/relap"
import { shortDate } from "@/utils/format"

const DEMO = 0

/** Home: the list of races. Pick one and you go straight to its what-if page. */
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
  const [notice, setNotice] = useState("")
  const saved = useSavedStore((s) => s.byRace)

  if (picked === null && races && races.length === 0 && skip < options.length - 1) setSkip(skip + 1)

  const q = query.trim().toLowerCase()
  const shown = (races ?? []).filter(
    (r) => !q || [r.event_name, r.location, r.country].some((x) => x?.toLowerCase().includes(q))
  )
  const ready = (races ?? []).filter((r) => r.available)
  const latest = ready.at(-1)
  const error = seasonsQuery.error ?? racesQuery.error

  return (
    <>
      <header className="appbar">
        <Link href="/" aria-label="ReLap home">
          <Wordmark />
        </Link>
      </header>

      <h1 className="pitch">Change one call. See the race again.</h1>

      <div className="filters">
        <label className="field">
          <span>Season</span>
          <span className="select">
            <select
              value={season ?? ""}
              onChange={(e) => {
                setPicked(Number(e.target.value))
                setNotice("")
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
        <label className="field">
          <span>Find a race</span>
          <input
            type="search"
            value={query}
            placeholder="Name or place"
            autoComplete="off"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      {error && <p className="error">Couldn&apos;t reach the simulator: {error.message}</p>}
      {!races && !error && <p className="muted">Loading races…</p>}

      {latest && !q && (
        <Link href={`/race/${latest.season}/${latest.round}`} className="featured">
          <span className="k">{latest.is_demo ? "Made-up race to try" : `Latest race · Round ${latest.round}`}</span>
          <span className="num">{latest.event_name}</span>
          <span className="small muted">{place(latest)}</span>
          <span className="go">Try a what-if ›</span>
        </Link>
      )}

      {races && (
        <>
          <div className="listhead">
            <span>All races</span>
            <span aria-live="polite">
              {q
                ? `${shown.length} of ${races.length} races`
                : `${races.length} race${races.length === 1 ? "" : "s"} · ${ready.length} ready`}
            </span>
          </div>
          {races.length === 0 && (
            <p className="muted">No races listed for this season yet. They appear once the data step has run for it.</p>
          )}
          {races.length > 0 && shown.length === 0 && <p className="muted">No race matches “{query}”.</p>}
          <ul className="races">
            {shown.map((r) => {
              const n = saved[raceKey(r.season, r.round)]?.length ?? 0
              const body = (
                <>
                  <span className="rd" aria-hidden="true">
                    {r.is_demo ? "D" : r.round}
                  </span>
                  <span className="nm">
                    {!r.is_demo && <span className="vh">Round {r.round}, </span>}
                    <b>
                      {r.event_name}
                      {n > 0 && <span className="sv">{n} saved</span>}
                    </b>
                    <span className="small muted">{place(r)}</span>
                  </span>
                  <span className={`st ${r.available ? "" : "no"}`}>{r.available ? "Ready" : "Not processed yet"}</span>
                  <span className="cv" aria-hidden="true">
                    ›
                  </span>
                </>
              )
              return (
                <li key={`${r.season}-${r.round}`}>
                  {r.available ? (
                    <Link href={`/race/${r.season}/${r.round}`} className="race-row">
                      {body}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="race-row"
                      aria-disabled="true"
                      onClick={() =>
                        setNotice(
                          `${r.event_name} isn't processed yet. It shows up here once the data step has run for it.`
                        )
                      }
                    >
                      {body}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
          <p className="small" aria-live="polite" style={{ color: "var(--warn)", minHeight: 21 }}>
            {notice}
          </p>
        </>
      )}

      {seasons?.note && (
        <p className="note" style={{ marginTop: 20 }}>
          {seasons.note}
        </p>
      )}
    </>
  )
}

function place(r: RaceSummary): string {
  if (r.is_demo) return "A made-up race for trying the simulator"
  return [r.location, shortDate(r.race_date)].filter(Boolean).join(" · ")
}
