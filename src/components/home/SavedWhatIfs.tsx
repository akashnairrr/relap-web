"use client"

import Paper from "@mui/material/Paper"
import Link from "next/link"
import { useMemo } from "react"

import { FORWARD } from "@/components/motion/PageTransition"
import { useSavedStore } from "@/stores/savedStore"
import { useStrategyStore } from "@/stores/strategyStore"
import { placeChange } from "@/utils/format"

/** The latest what-ifs saved in this browser, across every race, so you can jump straight back in. */
export function SavedWhatIfs() {
  const byRace = useSavedStore((s) => s.byRace)
  const setStrategy = useStrategyStore((s) => s.set)
  const recent = useMemo(
    () =>
      Object.entries(byRace)
        .flatMap(([race, list]) => list.map((item) => ({ race, item })))
        .sort((a, b) => b.item.savedAt.localeCompare(a.item.savedAt))
        .slice(0, 4),
    [byRace]
  )
  if (recent.length === 0) return null

  return (
    <Paper component="section" className="panel" aria-labelledby="saved-h">
      <h2 id="saved-h" className="section-title">
        Pick up where you left off
      </h2>
      <ul className="recent">
        {recent.map(({ race, item }) => {
          const [season, round] = race.split("-")
          const g = item.realPosition - item.simPosition
          return (
            <li key={`${race}-${item.id}`}>
              <Link
                href={`/race/${season}/${round}`}
                transitionTypes={FORWARD}
                className="recent-item"
                onClick={() => setStrategy(race, item.driver, item.stints)}
              >
                <span className="nm">
                  <b>{item.raceName ?? (season === "0" ? "Demo race" : `${season} round ${round}`)}</b>
                  <span className="small muted">
                    {item.driverName} · P{item.realPosition} to P{item.simPosition}
                  </span>
                </span>
                <span className={`chip ${g > 0 ? "up" : g < 0 ? "down" : ""}`}>{placeChange(g)}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </Paper>
  )
}
