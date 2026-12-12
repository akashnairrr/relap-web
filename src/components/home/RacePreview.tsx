"use client"

import Link from "next/link"
import { useMemo } from "react"

import { StintBar } from "@/components/race/StintBar"
import { useDebounced } from "@/hooks/useDebounced"
import { useRace, useSimulations } from "@/hooks/useRelapQueries"
import { raceKey } from "@/stores/savedStore"
import { useStrategyStore } from "@/stores/strategyStore"
import type { RaceSummary, StintIn } from "@/types/relap"
import { placeChange, shortDate } from "@/utils/format"
import { makePlans } from "@/utils/plans"
import { interruptions, interruptionText } from "@/utils/raceFacts"
import { teamColour } from "@/utils/teams"

/**
 * The race the scrubber is on: who won, how they ran it, and a few one-tap what-ifs with their result already
 * worked out. Data loads once the scrubber settles, so sliding across a season doesn't fire a request per race.
 */
export function RacePreview({ race }: { race: RaceSummary }) {
  const settled = useDebounced(race, 250)
  const still = settled.season === race.season && settled.round === race.round
  const detailQuery = useRace(settled.season, settled.round, settled.available)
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
  const tries = plans.slice(1, 4)
  const href = `/race/${race.season}/${race.round}`
  const key = raceKey(race.season, race.round)
  const start = (stints: StintIn[]) => winner && setStrategy(key, winner.code, stints)
  const firstName = winner?.name.split(" ")[0] ?? "the winner"

  return (
    <section className="preview" aria-labelledby="pv-h">
      <p className="pv-k">
        {race.is_demo
          ? "Made-up race to try"
          : [`Round ${race.round}`, race.location, shortDate(race.race_date)].filter(Boolean).join(" · ")}
      </p>
      <h2 id="pv-h" className="pv-name">
        {race.event_name}
      </h2>

      {!race.available ? (
        <p className="muted">
          This race isn&apos;t processed yet, so there&apos;s nothing to change. It opens up once the data step has run
          for it.
        </p>
      ) : (
        <>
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
              <dd>{real ? interruptionText(interruptions(real)) : "…"}</dd>
            </div>
          </dl>

          {winner && detail ? (
            <StintBar stints={winner.real_stints} totalLaps={detail.total_laps} label={`${winner.name}'s tyres`} />
          ) : (
            <div className="stintbar skeleton" aria-hidden="true" />
          )}

          {tries.length > 0 && (
            <>
              <h3 className="pv-sub">What if {firstName} had…</h3>
              <ul className="tries">
                {tries.map((p, i) => {
                  const r = sims[i + 1]?.data
                  const g = r ? r.final.real_position - r.final.sim_position : 0
                  return (
                    <li key={p.id}>
                      <Link href={href} className="try" onClick={() => start(p.stints)}>
                        <span className="nm">
                          <b>{p.name}</b>
                          <span className="small muted">{p.detail}</span>
                        </span>
                        <span className={`chip ${g > 0 ? "up" : g < 0 ? "down" : ""}`}>
                          {r
                            ? `P${r.final.sim_position} · ${placeChange(g)}`
                            : sims[i + 1]?.error
                              ? "Not allowed"
                              : "…"}
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </>
          )}

          <Link href={href} className="btn primary wide">
            Open the race and try your own
          </Link>
        </>
      )}
    </section>
  )
}
