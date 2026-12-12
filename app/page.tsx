"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, type RaceSummary } from "@/lib/api";

export default function RacePicker() {
  const [seasons, setSeasons] = useState<number[]>([]);
  const [demo, setDemo] = useState(false);
  const [note, setNote] = useState("");
  const [season, setSeason] = useState<number | null>(null);
  const [races, setRaces] = useState<RaceSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .seasons()
      .then((s) => {
        setSeasons(s.seasons);
        setDemo(s.demo);
        setNote(s.note);
        setSeason(s.demo ? 0 : s.seasons[0]);
      })
      .catch((e) => setError(String(e.message ?? e)));
  }, []);

  useEffect(() => {
    if (season === null) return;
    setRaces(null);
    api
      .races(season)
      .then((r) => setRaces(r.races))
      .catch((e) => setError(String(e.message ?? e)));
  }, [season]);

  const available = races?.filter((r) => r.available).length ?? 0;

  return (
    <>
      <h1>Pick a race</h1>
      <p className="muted">
        Choose a race, change one driver&apos;s tyre strategy, and see how it would have played out next to what
        really happened.
      </p>

      <div className="chips">
        {demo && (
          <button className={`chip ${season === 0 ? "on" : ""}`} onClick={() => setSeason(0)}>
            Demo race
          </button>
        )}
        {seasons.map((s) => (
          <button key={s} className={`chip ${season === s ? "on" : ""}`} onClick={() => setSeason(s)}>
            {s}
          </button>
        ))}
      </div>

      {error && <p className="error">Couldn&apos;t reach the simulator: {error}</p>}

      {races === null && !error && <p className="muted">Loading races…</p>}

      {races && races.length === 0 && (
        <p className="muted">
          No races listed for this season yet. They appear once the data step has run for it.
        </p>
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
                  <div className="muted small">
                    {[r.location, r.race_date].filter(Boolean).join(" · ")}
                  </div>
                </Link>
              ) : (
                <div key={r.round} className="race-card off">
                  <div className="round">Round {r.round}</div>
                  <div className="name">{r.event_name}</div>
                  <div className="muted small">Not processed yet</div>
                </div>
              ),
            )}
          </div>
        </>
      )}

      {note && (
        <p className="note" style={{ marginTop: 28 }}>
          {note}
        </p>
      )}
    </>
  );
}
