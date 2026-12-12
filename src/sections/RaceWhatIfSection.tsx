"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo } from "react"

import { GapChart } from "@/components/charts/GapChart"
import { PositionChart } from "@/components/charts/PositionChart"
import { StintBar } from "@/components/race/StintBar"
import { StrategyEditor } from "@/components/race/StrategyEditor"
import { Classification } from "@/components/results/Classification"
import { LapTable } from "@/components/results/LapTable"
import { useRace, useSimulation } from "@/hooks/useRelapQueries"
import { useStrategyStore } from "@/stores/strategyStore"
import type { StintIn } from "@/types/relap"
import { sameStrategy, toStintIn } from "@/utils/strategy"

export function RaceWhatIfSection({ season, round }: { season: number; round: number }) {
  const raceQuery = useRace(season, round)
  const race = raceQuery.data
  const { driver, stints, pickDriver, setStints } = useStrategyStore()
  const simulation = useSimulation(season, round)
  const { mutate } = simulation
  const result = simulation.data
  const running = simulation.isPending
  const error = (raceQuery.error ?? simulation.error)?.message ?? null

  const run = useCallback((code: string, s: StintIn[]) => mutate({ driver: code, stints: s.map(toStintIn) }), [mutate])

  const d = useMemo(() => race?.drivers.find((x) => x.code === driver), [race, driver])

  const choose = useCallback(
    (code: string) => {
      const next = race?.drivers.find((x) => x.code === code)
      if (!next) return
      // Picking a driver loads their real strategy and shows the real race.
      const real = next.real_stints.map(toStintIn)
      pickDriver(next.code, real)
      run(next.code, real)
    },
    [race, pickDriver, run]
  )

  // When the race loads, start on the first driver who ran a real distance.
  useEffect(() => {
    if (!race) return
    const first = race.drivers.find((x) => x.laps > 10) ?? race.drivers[0]
    if (first) choose(first.code)
  }, [race, choose])

  if (!race) {
    return error ? <p className="error">{error}</p> : <p className="muted">Loading race…</p>
  }

  const changed = d ? !sameStrategy(stints, d.real_stints) : false

  return (
    <>
      <p className="small">
        <Link href="/" className="muted">
          ← All races
        </Link>
      </p>
      <h1>
        {race.is_demo ? "" : `${race.season} `}
        {race.event_name}
      </h1>
      <p className="muted">
        {race.circuit} · {race.total_laps} laps
        {race.is_demo ? " · a made-up race for trying the simulator" : ""}
      </p>

      <div className="two grid" style={{ marginTop: 16 }}>
        <section className="panel">
          <h2>Driver</h2>
          <select value={driver} onChange={(e) => choose(e.target.value)} style={{ width: "100%" }}>
            {race.drivers.map((x) => (
              <option key={x.code} value={x.code}>
                {x.official_position ? `P${x.official_position} ` : ""}
                {x.name} ({x.team}){x.laps < race.total_laps - 3 ? ` – ${x.status}` : ""}
              </option>
            ))}
          </select>
          {d && (
            <div style={{ marginTop: 14 }}>
              <div className="muted small" style={{ marginBottom: 6 }}>
                Real strategy
              </div>
              <StintBar stints={d.real_stints} totalLaps={race.total_laps} />
              <div className="muted small" style={{ margin: "12px 0 6px" }}>
                What-if strategy
              </div>
              <StintBar stints={stints} totalLaps={race.total_laps} />
            </div>
          )}
          <p className="muted small" style={{ marginTop: 14 }}>
            Pit stops here cost about {race.model.pit_loss.toFixed(0)} s, or{" "}
            {Math.round(race.model.sc_pit_factor * 100)}% of that under a safety car. Passing on track needs about{" "}
            {race.model.overtake_threshold.toFixed(1)} s a lap of extra pace.
          </p>
        </section>

        <section className="panel">
          <h2>Change the strategy</h2>
          {d && (
            <StrategyEditor
              stints={stints}
              laps={d.laps}
              compounds={race.compounds}
              compoundsRun={d.compounds_run}
              onChange={setStints}
            />
          )}
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn primary" onClick={() => d && run(d.code, stints)} disabled={running || !d}>
              {running ? "Running…" : "Run what-if"}
            </button>
            <button
              className="btn"
              disabled={!changed || running}
              onClick={() => {
                if (!d) return
                const real = d.real_stints.map(toStintIn)
                setStints(real)
                run(d.code, real)
              }}
            >
              Back to the real strategy
            </button>
          </div>
          {error && <p className="error small">{error}</p>}
        </section>
      </div>

      {result && result.driver === driver && (
        <>
          <section className="panel" style={{ marginTop: 16 }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <h2 style={{ margin: 0 }}>What changed</h2>
              <span className={`badge ${result.confidence.level}`}>{result.confidence.level} confidence</span>
            </div>
            <p className="summary">{result.summary}</p>
            <div className="big">
              <div className="stat">
                <div className="v">P{result.final.sim_position}</div>
                <div className="l">What-if finish</div>
              </div>
              <div className="stat">
                <div className="v">P{result.final.real_position}</div>
                <div className="l">Real finish (on the road)</div>
              </div>
              <div className="stat">
                <div className={`v ${result.final.time_delta < 0 ? "up" : result.final.time_delta > 0 ? "down" : ""}`}>
                  {result.final.time_delta > 0 ? "+" : ""}
                  {result.final.time_delta.toFixed(1)} s
                </div>
                <div className="l">Race time vs real</div>
              </div>
            </div>
          </section>

          <section className="panel" style={{ marginTop: 16 }}>
            <h2>Position by lap</h2>
            <PositionChart result={result} totalLaps={race.total_laps} />
          </section>

          <div className="two grid" style={{ marginTop: 16 }}>
            <section className="panel">
              <h2>Time against the real race</h2>
              <GapChart result={result} totalLaps={race.total_laps} />
            </section>
            <section className="panel">
              <h2>Final order</h2>
              <Classification result={result} />
            </section>
          </div>

          <section className="panel" style={{ marginTop: 16 }}>
            <h2>Lap by lap</h2>
            <LapTable result={result} />
          </section>

          <section className="panel" style={{ marginTop: 16 }}>
            <h2>How far to trust this</h2>
            <ul className="muted small" style={{ margin: 0, paddingLeft: 18 }}>
              {result.confidence.notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  )
}
