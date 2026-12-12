import type { StintIn } from "@/types/relap"
import { compoundColour, compoundLetter, compoundText, titleCase } from "@/utils/compounds"

/** A strategy as a bar of stints. Every stint carries its letter, so colour is never the only cue. */
export function StintBar({ stints, totalLaps, label }: { stints: StintIn[]; totalLaps: number; label?: string }) {
  const text = stints.map((s) => `${titleCase(s.compound)} laps ${s.start_lap} to ${s.end_lap}`).join(", ")
  return (
    <div className="stintbar" role="img" aria-label={label ? `${label}: ${text}` : text}>
      {stints.map((s, i) => {
        const span = s.end_lap - s.start_lap + 1
        return (
          <div
            key={i}
            className={`tyre-${s.compound}`}
            style={{
              width: `${(span / totalLaps) * 100}%`,
              backgroundColor: compoundColour(s.compound),
              color: compoundText(s.compound),
            }}
          >
            {span / totalLaps > 0.06 ? compoundLetter(s.compound) : ""}
          </div>
        )
      })}
    </div>
  )
}
