"use client"

import Link from "next/link"
import { useState } from "react"

import { useRaces, useSeasons } from "@/hooks/useRelapQueries"

export function RacePickerSection() {
  const seasonsQuery = useSeasons()
  const [picked, setPicked] = useState<number | null>(null)
  const seasons = seasonsQuery.data
  const season = picked ?? (seasons ? (seasons.demo ? 0 : (seasons.seasons[0] ?? null)) : null)
  const racesQuery = useRaces(season)
  const races = racesQuery.data?.races
  const error = seasonsQuery.error ?? racesQuery.error

  const available = races?.filter((r) => r.available).length ?? 0

  return (
    <>
      <h1>Pick a race</h1>
      <p className="muted">
        Choose a race, change one driver&apos;s tyre strategy, and see how it would have played out next to what really
        happened.
      </p>

      <div className="chips">
        {seasons?.demo && (
          <button className={`chip ${season === 0 ? "on" : ""}`} onClick={() => setPicked(0)}>
            Demo race
          </button>
        )}
        {seasons?.seasons.map((s) => (
          <button key={s} className={`chip ${season === s ? "on" : ""}`} onClick={() => setPicked(s)}>
            {s}
          </button>
        ))}
      </div>

      {error && <p className="error">Couldn&apos;t reach the simulator: {error.message}</p>}

      {!races && !error && <p className="muted">Loading races…</p>}

      {races && races.length === 0 && (
        <p className="muted">No races listed for this season yet. They appear once the data step has run for it.</p>
      )}

      {races && races.length > 0 && (
        <>
          <p className="muted small">
            {available} of {races.length} races ready to simulate.
          </p>
          <div className="races">
            {races.map((r) =>
              r.available ? (
                <Link key={r.round} href={`/race/${r.season}/${r.round}`} className="race-card on">
                  <div className="round">{r.is_demo ? "Made-up race" : `Round ${r.round}`}</div>
                  <div className="name">{r.event_name}</div>
                  <div className="muted small">{[r.location, r.race_date].filter(Boolean).join(" · ")}</div>
                </Link>
              ) : (
                <div key={r.round} className="race-card off">
                  <div className="round">Round {r.round}</div>
                  <div className="name">{r.event_name}</div>
                  <div className="muted small">Not processed yet</div>
                </div>
              )
            )}
          </div>
        </>
      )}

      {seasons?.note && (
        <p className="note" style={{ marginTop: 28 }}>
          {seasons.note}
        </p>
      )}
    </>
  )
}
