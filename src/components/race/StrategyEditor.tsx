"use client"

import type { StintIn } from "@/types/relap"
import { compoundColour, titleCase } from "@/utils/compounds"
import { addStop, removeStop, setCompound, setPitLap } from "@/utils/strategy"

type Props = {
  stints: StintIn[]
  laps: number
  compounds: string[]
  compoundsRun: string[]
  onChange: (s: StintIn[]) => void
}

/** Each stint has a compound and the lap it ends on (its pit lap). The last stint runs to the flag. */
export function StrategyEditor({ stints, laps, compounds, compoundsRun, onChange }: Props) {
  return (
    <div>
      {stints.map((s, i) => {
        const last = i === stints.length - 1
        return (
          <div className="stint-row" key={i}>
            <span className="dot" style={{ background: compoundColour(s.compound) }} />
            <select
              value={s.compound}
              onChange={(e) => onChange(setCompound(stints, i, e.target.value))}
              aria-label={`Stint ${i + 1} compound`}
            >
              {compounds.map((c) => (
                <option key={c} value={c}>
                  {titleCase(c)}
                  {compoundsRun.includes(c) ? "" : " (field data)"}
                </option>
              ))}
            </select>
            <div className="row small">
              <span className="muted">Laps {s.start_lap}–</span>
              {last ? (
                <span>{s.end_lap} (flag)</span>
              ) : (
                <>
                  <input
                    type="number"
                    value={s.end_lap}
                    min={s.start_lap}
                    max={(stints[i + 1]?.end_lap ?? laps) - 1}
                    onChange={(e) => onChange(setPitLap(stints, i, Number(e.target.value)))}
                    aria-label={`Stint ${i + 1} pit lap`}
                  />
                  <span className="muted">pit lap</span>
                </>
              )}
            </div>
            {!last ? (
              <button className="btn small" onClick={() => onChange(removeStop(stints, i))} title="Remove this stop">
                Remove stop
              </button>
            ) : (
              <span />
            )}
          </div>
        )
      })}
      <div className="row" style={{ marginTop: 10 }}>
        <button
          className="btn"
          onClick={() => onChange(addStop(stints, compounds, laps))}
          disabled={stints.length >= 5}
        >
          Add a stop
        </button>
      </div>
    </div>
  )
}
