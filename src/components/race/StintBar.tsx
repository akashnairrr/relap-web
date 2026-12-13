import Box from "@mui/material/Box"

import type { StintIn } from "@/types/relap"
import { compoundColour, compoundLetter, compoundText, titleCase } from "@/utils/compounds"

type BarStint = StintIn & { estimated?: boolean }

/** A strategy as a bar of stints. Every stint carries its letter, so colour is never the only cue.
 * A stint whose tyre was guessed from lap times gets a question mark. */
export function StintBar({
  stints,
  totalLaps,
  label,
  height = 22,
}: {
  stints: BarStint[]
  totalLaps: number
  label?: string
  height?: number
}) {
  const text = stints
    .map((s) => `${titleCase(s.compound)}${s.estimated ? " (estimated)" : ""} laps ${s.start_lap} to ${s.end_lap}`)
    .join(", ")
  return (
    <Box
      className="stintbar"
      role="img"
      aria-label={label ? `${label}: ${text}` : text}
      sx={{
        display: "flex",
        gap: "3px",
        height,
        width: "100%",
        "& > div": {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "6px",
          fontFamily: "var(--font-display), sans-serif",
          fontWeight: 800,
          fontStyle: "italic",
          fontSize: height > 18 ? 13 : 11,
          overflow: "hidden",
          whiteSpace: "nowrap",
        },
      }}
    >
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
              opacity: s.estimated ? 0.7 : 1,
            }}
          >
            {span / totalLaps > 0.06 ? `${compoundLetter(s.compound)}${s.estimated ? "?" : ""}` : ""}
          </div>
        )
      })}
    </Box>
  )
}
