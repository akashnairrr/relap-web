"use client"

import Link from "next/link"
import { useState } from "react"

import { Wordmark } from "@/components/brand/Wordmark"
import { useRaces, useSeasons } from "@/hooks/useRelapQueries"
import { raceKey, useSavedStore } from "@/stores/savedStore"
import type { RaceSummary } from "@/types/relap"
import { shortDate } from "@/utils/format"

const UNAVAILABLE: Record<Exclude<RaceSummary["status"], "ready">, { label: string; why: string }> = {
  upcoming: { label: "Not raced yet", why: "hasn't been raced yet" },
  failed: { label: "No data", why: "couldn't be loaded: the timing data for it is incomplete" },
  not_loaded: { label: "Not loaded yet", why: "isn't loaded yet. It shows up here once the data step has run for it" },
}

/** Home: the list of races. Pick one and you go straight to its what-if page. */
export function HomeSection() {
  const seasonsQuery = useSeasons()
  const seasons = seasonsQuery.data
  const [picked, setPicked] = useState<number | null>(null)
  const options = seasons?.seasons ?? []
  // Until someone picks a season, start on the newest one with a race ready.
  const season = picked ?? seasons?.default_season ?? options[0] ?? null
  const racesQuery = useRaces(season)
  const races = racesQuery.data?.races
  const [query, setQuery] = useState("")
  const [notice, setNotice] = useState("")
  const saved = useSavedStore((s) => s.byRace)

  const q = query.trim().toLowerCase()
  const shown = (races ?? []).filter(
    (r) => !q || [r.event_name, r.location, r.country].some((x) => x?.toLowerCase().includes(q))
  )
  const ready = (races ?? []).filter((r) => r.status === "ready")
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
                  {s}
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
          <span className="k">Latest race · Round {latest.round}</span>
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
                    {r.round}
                  </span>
                  <span className="nm">
                    <span className="vh">Round {r.round}, </span>
                    <b>
                      {r.event_name}
                      {n > 0 && <span className="sv">{n} saved</span>}
                    </b>
                    <span className="small muted">{place(r)}</span>
                  </span>
                  <span className={`st ${r.status === "ready" ? "" : "no"}`}>
                    {r.status === "ready" ? "Ready" : UNAVAILABLE[r.status].label}
                  </span>
                  <span className="cv" aria-hidden="true">
                    ›
                  </span>
                </>
              )
              return (
                <li key={`${r.season}-${r.round}`}>
                  {r.status === "ready" ? (
                    <Link href={`/race/${r.season}/${r.round}`} className="race-row">
                      {body}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="race-row"
                      aria-disabled="true"
                      onClick={() => r.status !== "ready" && setNotice(`${r.event_name} ${UNAVAILABLE[r.status].why}.`)}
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
  return [r.location, shortDate(r.race_date)].filter(Boolean).join(" · ")
}
