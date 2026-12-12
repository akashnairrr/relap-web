"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Classification } from "@/components/Classification";
import { GapChart } from "@/components/GapChart";
import { LapTable } from "@/components/LapTable";
import { PositionChart } from "@/components/PositionChart";
import { StintBar } from "@/components/StintBar";
import { StrategyEditor } from "@/components/StrategyEditor";
import { api, type RaceDetail, type SimResult, type Stint } from "@/lib/api";

const sameStrategy = (a: Stint[], b: Stint[]) =>
  a.length === b.length &&
  a.every((s, i) => s.compound === b[i].compound && s.start_lap === b[i].start_lap && s.end_lap === b[i].end_lap);

export default function RacePage() {
  const params = useParams<{ season: string; round: string }>();
  const season = Number(params.season);
  const round = Number(params.round);

  const [race, setRace] = useState<RaceDetail | null>(null);
  const [driver, setDriver] = useState<string>("");
  const [stints, setStints] = useState<Stint[]>([]);
  const [result, setResult] = useState<SimResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    api
      .race(season, round)
      .then((r) => {
        setRace(r);
        const first = r.drivers.find((d) => d.laps > 10) ?? r.drivers[0];
        setDriver(first.code);
      })
      .catch((e) => setError(String(e.message ?? e)));
  }, [season, round]);

  const d = useMemo(() => race?.drivers.find((x) => x.code === driver), [race, driver]);

  const run = useCallback(
    async (code: string, s: Stint[]) => {
      setRunning(true);
      setError(null);
      try {
        setResult(await api.simulate(season, round, code, s));
      } catch (e) {
        setError(String((e as Error).message ?? e));
      } finally {
        setRunning(false);
      }
    },
    [season, round],
  );

  // Picking a driver loads their real strategy and shows the real race.
  useEffect(() => {
    if (!d) return;
    const real = d.real_stints.map(({ compound, start_lap, end_lap }) => ({ compound, start_lap, end_lap }));
    setStints(real);
    setResult(null);
    run(d.code, real);
  }, [d, run]);

  if (!race) {
    return error ? <p className="error">{error}</p> : <p className="muted">Loading race…</p>;
  }

  const changed = d ? !sameStrategy(stints, d.real_stints) : false;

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

      <div className="grid two" style={{ marginTop: 16 }}>
        <section className="panel">
          <h2>Driver</h2>
          <select value={driver} onChange={(e) => setDriver(e.target.value)} style={{ width: "100%" }}>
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
            Pit stops here cost about {race.model.pit_loss.toFixed(0)} s, or {Math.round(race.model.sc_pit_factor * 100)}% of
            that under a safety car. Passing on track needs about {race.model.overtake_threshold.toFixed(1)} s a lap of
            extra pace.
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
                if (!d) return;
                const real = d.real_stints.map(({ compound, start_lap, end_lap }) => ({ compound, start_lap, end_lap }));
                setStints(real);
                run(d.code, real);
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

          <div className="grid two" style={{ marginTop: 16 }}>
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
  );
}
