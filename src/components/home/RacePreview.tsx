"use client"

import Paper from "@mui/material/Paper"
import Link from "next/link"
import { useMemo } from "react"

import { ErrorNotice } from "@/components/feedback/ErrorNotice"
import { LoadingNote } from "@/components/feedback/LoadingNote"
import { ChipSkeleton, Line, PreviewBodySkeleton } from "@/components/feedback/Skeletons"
import { FORWARD } from "@/components/motion/PageTransition"
import { StintBar } from "@/components/race/StintBar"
import { useDebounced } from "@/hooks/useDebounced"
import { useRace, useSimulations } from "@/hooks/useRelapQueries"
import { raceKey } from "@/stores/savedStore"
import { useStrategyStore } from "@/stores/strategyStore"
import type { RaceSummary, StintIn } from "@/types/relap"
import { describeError, shortError } from "@/utils/errors"
import { placeChange, shortDate } from "@/utils/format"
import { makePlans } from "@/utils/plans"
import { interruptions, interruptionText } from "@/utils/raceFacts"
import { isReady, whyUnavailable } from "@/utils/raceStatus"
import { teamColour } from "@/utils/teams"

/**
 * The race the scrubber is on: who won, how they ran it, and a few one-tap what-ifs with their result already
 * worked out. Data loads once the scrubber settles, so sliding across a season doesn't fire a request per race.
 */
export function RacePreview({ race }: { race: RaceSummary }) {
  const settled = useDebounced(race, 250)
  const still = settled.season === race.season && settled.round === race.round
  const detailQuery = useRace(settled.season, settled.round, isReady(settled))
  const detail = still ? detailQuery.data : undefined
  const setStrategy = useStrategyStore((s) => s.set)

  const winner = useMemo(() => detail?.drivers.find((d) => d.official_position === 1) ?? detail?.drivers[0], [detail])
  const plans = useMemo(
    () => (winner && detail ? makePlans(winner.real_stints, winner.laps, detail.compounds) : []),
    [winner, detail]
  )
  const sims = useSimulations(
    settled.season,
    settled.round,
    winner && still ? winner.code : "",
    plans.map((p) => p.stints)
  )
  const real = sims[0]?.data
  const detailError = still ? detailQuery.error : null
  const loading = isReady(race) && !detail && !detailError
  const tries = plans.slice(1, 4)
  const href = `/race/${race.season}/${race.round}`
  const key = raceKey(race.season, race.round)
  const start = (stints: StintIn[]) => winner && setStrategy(key, winner.code, stints)
  const firstName = winner?.name.split(" ")[0] ?? "the winner"

  return (
    <Paper component="section" className="preview" aria-labelledby="pv-h">
      <p className="pv-k">
        {[`Round ${race.round}`, race.location, shortDate(race.race_date)].filter(Boolean).join(" · ")}
      </p>
      <h2 id="pv-h" className="pv-name">
        {race.event_name}
      </h2>

      {!isReady(race) ? (
        <p className="muted">{whyUnavailable(race)} There&apos;s nothing to change until it&apos;s ready.</p>
      ) : detailError ? (
        <ErrorNotice error={detailError} onRetry={() => void detailQuery.refetch()} retrying={detailQuery.isFetching} />
      ) : loading ? (
        <div aria-busy="true" className="sk-stack" style={{ gap: 14 }}>
          <span className="vh" role="status">
            Loading {race.event_name}
          </span>
          <div aria-hidden="true" className="sk-stack" style={{ gap: 14 }}>
            <PreviewBodySkeleton />
          </div>
          <LoadingNote loading />
        </div>
      ) : (
        <div className="pv-body reveal">
          <div className="pv-real">
            <dl className="facts">
              <div>
                <dt>Winner</dt>
                <dd>
                  {winner ? (
                    <>
                      <span className="team-dot" style={{ background: teamColour(winner.team) }} aria-hidden="true" />
                      {winner.name}
                    </>
                  ) : (
                    "…"
                  )}
                </dd>
              </div>
              <div>
                <dt>Laps</dt>
                <dd>{detail?.total_laps ?? "…"}</dd>
              </div>
              <div>
                <dt>Winner&apos;s stops</dt>
                <dd>{winner ? winner.real_stints.length - 1 : "…"}</dd>
              </div>
              <div>
                <dt>Safety cars</dt>
                <dd>{real ? interruptionText(interruptions(real)) : sims[0]?.error ? "–" : <Line width="70%" />}</dd>
              </div>
            </dl>

            {winner && detail ? (
              <StintBar stints={winner.real_stints} totalLaps={detail.total_laps} label={`${winner.name}'s tyres`} />
            ) : (
              <div className="stintbar skeleton" aria-hidden="true" />
            )}
          </div>

          {tries.length > 0 && (
            <div className="pv-tries">
              <h3 className="pv-sub">What if {firstName} had…</h3>
              <ul className="tries">
                {tries.map((p, i) => {
                  const q = sims[i + 1]
                  const r = q?.data
                  const g = r ? r.final.real_position - r.final.sim_position : 0
                  const failed = !r && q?.error ? describeError(q.error) : null
                  const chip = r ? (
                    <span className={`chip ${g > 0 ? "up" : g < 0 ? "down" : ""}`}>
                      {`P${r.final.sim_position} · ${placeChange(g)}`}
                    </span>
                  ) : failed ? (
                    <span className="chip">{shortError(failed)}</span>
                  ) : (
                    <>
                      <span className="vh">Working out the result</span>
                      <ChipSkeleton />
                    </>
                  )
                  // A plan that breaks a race rule says which rule, and isn't offered as something to open.
                  if (failed?.kind === "invalid_strategy") {
                    return (
                      <li key={p.id}>
                        <div className="try off">
                          <span className="nm">
                            <b>{p.name}</b>
                            <span className="small muted">{p.detail}</span>
                            <span className="small why">{failed.message}</span>
                          </span>
                          {chip}
                        </div>
                      </li>
                    )
                  }
                  return (
                    <li key={p.id}>
                      <Link href={href} transitionTypes={FORWARD} className="try" onClick={() => start(p.stints)}>
                        <span className="nm">
                          <b>{p.name}</b>
                          <span className="small muted">{p.detail}</span>
                        </span>
                        {chip}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          <Link href={href} transitionTypes={FORWARD} className="btn primary wide">
            Open the race and try your own
          </Link>
        </div>
      )}
    </Paper>
  )
}
