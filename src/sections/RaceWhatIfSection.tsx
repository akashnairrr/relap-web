"use client"

import ButtonBase from "@mui/material/ButtonBase"
import Paper from "@mui/material/Paper"
import AppBar from "@mui/material/AppBar"
import Link from "next/link"
import { useMemo, useState } from "react"

import { ErrorNotice } from "@/components/feedback/ErrorNotice"
import { LoadingNote } from "@/components/feedback/LoadingNote"
import {
  Line,
  PlanCardsSkeleton,
  RaceCentreSkeleton,
  ResultTextSkeleton,
  WhatIfSkeleton,
} from "@/components/feedback/Skeletons"
import { BACK, PageTransition } from "@/components/motion/PageTransition"
import { DriverNotes } from "@/components/race/DriverNotes"
import { DriverSelect } from "@/components/race/DriverSelect"
import { PlanPicker } from "@/components/race/PlanPicker"
import { RaceCentre } from "@/components/race/RaceCentre"
import { StintTimeline } from "@/components/race/StintTimeline"
import { useDebounced } from "@/hooks/useDebounced"
import { useRace, useSimulation, useSimulations } from "@/hooks/useRelapQueries"
import { raceKey, useSavedStore } from "@/stores/savedStore"
import { useStrategyStore } from "@/stores/strategyStore"
import type { StintIn } from "@/types/relap"
import { placeChange } from "@/utils/format"
import { makePlans } from "@/utils/plans"
import { resultSentence } from "@/utils/story"
import { sameStrategy, toStintIn } from "@/utils/strategy"

/**
 * The what-if page: everything for one race on one page. Driver and plan at the top, the timeline to fine-tune,
 * then the race as a feed. The result re-runs by itself as the strategy changes.
 */
export function RaceWhatIfSection({ season, round }: { season: number; round: number }) {
  const raceQuery = useRace(season, round)
  const race = raceQuery.data
  const store = useStrategyStore()
  const [history, setHistory] = useState<StintIn[][]>([])
  const key = raceKey(season, round)

  // Until someone changes something, show the winner (or the first driver who ran a real distance) as it happened.
  const fallback = useMemo(
    () =>
      race &&
      (race.drivers.find((x) => x.official_position === 1 && x.can_change) ??
        race.drivers.find((x) => x.laps > 10) ??
        race.drivers.find((x) => x.can_change)),
    [race]
  )
  const active = store.race === key && race?.drivers.some((x) => x.code === store.driver && x.can_change)
  const driver = active ? store.driver : (fallback?.code ?? "")
  const d = useMemo(() => race?.drivers.find((x) => x.code === driver), [race, driver])
  const fallbackStints = useMemo(() => (fallback ? fallback.real_stints.map(toStintIn) : []), [fallback])
  const stints = active ? store.stints : fallbackStints
  const setStints = (next: StintIn[]) => store.set(key, driver, next)

  const choose = (code: string) => {
    const next = race?.drivers.find((x) => x.code === code)
    if (!next?.can_change) return
    store.set(key, next.code, next.real_stints.map(toStintIn))
    setHistory([])
  }

  const ready = d !== undefined
  const settled = useDebounced(stints, 200)
  const sim = useSimulation(season, round, ready ? driver : "", settled)
  const result = sim.data && sim.data.driver === driver ? sim.data : undefined

  const plans = useMemo(() => (d && race ? makePlans(d.real_stints, d.laps, race.compounds) : []), [d, race])
  const previews = useSimulations(
    season,
    round,
    ready ? driver : "",
    plans.map((p) => p.stints)
  )

  const savedList = useSavedStore((s) => s.byRace[key])
  const save = useSavedStore((s) => s.save)
  const removeSaved = useSavedStore((s) => s.remove)
  const isSaved = (savedList ?? []).some((x) => x.driver === driver && sameStrategy(x.stints, stints))

  const begin = () => setHistory((h) => [...h.slice(-29), stints])
  const apply = (next: StintIn[]) => {
    begin()
    setStints(next)
  }

  if (!race) {
    return (
      <>
        <AppBar component="header" position="sticky" elevation={0} className="appbar">
          <Link href="/" transitionTypes={BACK} className="barbtn" aria-label="Back to races">
            ‹ Races
          </Link>
          {!raceQuery.error && (
            <div className="title" aria-hidden="true">
              <Line width={200} height={22} />
              <Line width={120} height={16} />
            </div>
          )}
        </AppBar>
        <PageTransition>
          {raceQuery.error ? (
            <div className="page-message">
              <ErrorNotice
                error={raceQuery.error}
                onRetry={() => void raceQuery.refetch()}
                retrying={raceQuery.isFetching}
                focus
              >
                <Link href="/" transitionTypes={BACK} className="btn">
                  Back to races
                </Link>
              </ErrorNotice>
            </div>
          ) : (
            <>
              <LoadingNote loading />
              <WhatIfSkeleton />
            </>
          )}
        </PageTransition>
      </>
    )
  }

  const title = `${race.season} ${race.event_name}`
  const changed = d ? !sameStrategy(stints, d.real_stints) : false
  const gained = result ? result.final.real_position - result.final.sim_position : 0
  const updating = sim.isFetching || stints !== settled

  return (
    <>
      <AppBar component="header" position="sticky" elevation={0} className="appbar">
        <Link href="/" transitionTypes={BACK} className="barbtn" aria-label="Back to races">
          ‹ Races
        </Link>
        <div className="title">
          <h1 style={{ fontFamily: "inherit", fontSize: 16, margin: 0, fontWeight: 600 }}>{title}</h1>
          <small>
            {d?.name ?? "…"} · {race.total_laps} laps
          </small>
        </div>
        <ButtonBase
          type="button"
          className="barbtn"
          disabled={!result || isSaved}
          onClick={() =>
            result &&
            d &&
            save(key, {
              driver: d.code,
              driverName: d.name,
              stints,
              simPosition: result.final.sim_position,
              realPosition: result.final.real_position,
              raceName: title,
            })
          }
        >
          {isSaved ? "Saved" : "Save"}
        </ButtonBase>
      </AppBar>

      <PageTransition>
        <div className="whatif fade-in">
          <div className="stack">
            <Paper component="section" className="panel" aria-labelledby="plan-h">
              <DriverSelect drivers={race.drivers} value={driver} totalLaps={race.total_laps} onChange={choose} />
              {d && <DriverNotes driver={d} />}
              <h2 id="plan-h" className="section-title">
                Pick a plan
              </h2>
              <p className="small muted" style={{ marginTop: 0 }}>
                Each plan shows what it would change before you pick it.
              </p>
              {!d && <PlanCardsSkeleton />}
              {d && (
                <PlanPicker
                  plans={plans}
                  previews={previews}
                  current={stints}
                  totalLaps={race.total_laps}
                  onPick={(p) => apply(p.stints)}
                />
              )}
              {savedList && savedList.length > 0 && (
                <>
                  <h3 className="small" style={{ fontFamily: "inherit", fontWeight: 600, margin: "16px 0 8px" }}>
                    Saved for this race
                  </h3>
                  <div className="saved-list">
                    {savedList.map((s) => (
                      <span key={s.id} className="saved-item">
                        <ButtonBase
                          type="button"
                          onClick={() => {
                            store.set(key, s.driver, s.stints)
                            setHistory([])
                          }}
                        >
                          {s.driverName.split(" ").at(-1)} · P{s.simPosition}
                          <span className="muted"> (real P{s.realPosition})</span>
                        </ButtonBase>
                        <ButtonBase
                          type="button"
                          aria-label={`Remove saved what-if for ${s.driverName}`}
                          onClick={() => removeSaved(key, s.id)}
                        >
                          ✕
                        </ButtonBase>
                      </span>
                    ))}
                  </div>
                </>
              )}
            </Paper>

            <Paper component="section" className="panel" aria-labelledby="tune-h">
              <h2 id="tune-h" className="section-title">
                Fine-tune
              </h2>
              <div className="result">
                <div>
                  <div className="small muted">Your finish</div>
                  <div className="num">
                    {result ? (
                      // A new finish swaps in with a small lift, so a changed result is easy to notice.
                      <span key={result.final.sim_position} className="pop">{`P${result.final.sim_position}`}</span>
                    ) : sim.error ? (
                      "–"
                    ) : (
                      <Line width={70} height={52} />
                    )}
                  </div>
                </div>
                {result && (
                  <span key={gained} className={`chip ${gained > 0 ? "up" : gained < 0 ? "down" : ""}`}>
                    {placeChange(gained)}
                  </span>
                )}
              </div>
              {sim.error ? (
                <ErrorNotice compact error={sim.error} onRetry={() => void sim.refetch()} retrying={sim.isFetching} />
              ) : (
                <p className="say small" aria-live="polite">
                  {result ? (
                    resultSentence(result)
                  ) : (
                    <>
                      <span className="vh">Working it out</span>
                      <ResultTextSkeleton />
                    </>
                  )}
                  {updating && result ? <span className="muted"> Updating…</span> : null}
                </p>
              )}
              {!result && !sim.error && <LoadingNote loading={sim.isFetching || sim.isPending} />}
              {d && (
                <StintTimeline
                  stints={stints}
                  realStints={d.real_stints}
                  totalLaps={race.total_laps}
                  compounds={race.compounds}
                  compoundsRun={d.compounds_run}
                  estimatedCompounds={race.estimated_compounds}
                  onBegin={begin}
                  onChange={setStints}
                  canUndo={history.length > 0}
                  onUndo={() => {
                    const prev = history.at(-1)
                    if (!prev) return
                    setHistory((h) => h.slice(0, -1))
                    setStints(prev)
                  }}
                  changed={changed}
                  onReset={() => apply(d.real_stints.map(toStintIn))}
                />
              )}
              <p className="small muted" style={{ marginTop: 12 }}>
                A stop here costs about {race.model.pit_loss.toFixed(0)} s, or{" "}
                {Math.round(race.model.sc_pit_factor * 100)}% of that under a safety car. Passing needs about{" "}
                {race.model.overtake_threshold.toFixed(1)} s a lap of extra pace.
              </p>
            </Paper>
          </div>

          <div
            className="side"
            data-updating={result && updating ? "true" : undefined}
            aria-busy={result && updating ? true : undefined}
          >
            {result ? (
              <RaceCentre
                result={result}
                totalLaps={race.total_laps}
                pitLoss={race.model.pit_loss}
                scFactor={race.model.sc_pit_factor}
              />
            ) : sim.error ? (
              <Paper component="section" className="panel">
                <p className="muted" style={{ margin: 0 }}>
                  The race shows here once the plan works. Change the strategy, or pick one of the plans.
                </p>
              </Paper>
            ) : (
              <RaceCentreSkeleton />
            )}
          </div>
        </div>
      </PageTransition>
    </>
  )
}
