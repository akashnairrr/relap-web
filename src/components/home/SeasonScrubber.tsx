"use client"

import ButtonBase from "@mui/material/ButtonBase"
import InputBase from "@mui/material/InputBase"
import type { RaceSummary } from "@/types/relap"
import { isReady, UNAVAILABLE } from "@/utils/raceStatus"

/**
 * Slide through a season's races. It's a native range input (in Material UI's InputBase) underneath, so arrow keys, Home/End and screen
 * readers work as they would on any slider; the dots behind it show which races are ready.
 */
export function SeasonScrubber({
  races,
  index,
  onChange,
}: {
  races: RaceSummary[]
  index: number
  onChange: (index: number) => void
}) {
  const last = races.length - 1
  const current = races[index]
  if (!current || last < 1) return null
  const first = races[0]
  const end = races[last]

  return (
    <div className="scrub">
      <div className="scrub-head">
        <span className="small muted" id="scrub-label">
          Round {current.round} of {end?.round ?? races.length}
        </span>
        <span className="scrub-steps">
          <ButtonBase
            type="button"
            className="step"
            aria-label="Previous race"
            disabled={index === 0}
            onClick={() => onChange(index - 1)}
          >
            ‹
          </ButtonBase>
          <ButtonBase
            type="button"
            className="step"
            aria-label="Next race"
            disabled={index === last}
            onClick={() => onChange(index + 1)}
          >
            ›
          </ButtonBase>
        </span>
      </div>
      <div className="scrub-track">
        <div className="scrub-ticks" aria-hidden="true">
          {races.map((r, i) => (
            <span
              key={r.round}
              className={`tick ${isReady(r) ? "ready" : ""} ${i === index ? "on" : ""}`}
              style={{ left: `${(i / last) * 100}%` }}
            />
          ))}
          <span className="scrub-fill" style={{ width: `${(index / last) * 100}%` }} />
        </div>
        <InputBase
          type="range"
          value={index}
          slotProps={{
            input: {
              className: "scrub-range",
              min: 0,
              max: last,
              step: 1,
              "aria-labelledby": "scrub-label",
              "aria-valuetext": `Round ${current.round}, ${current.event_name}${current.status === "ready" ? "" : `, ${UNAVAILABLE[current.status].label.toLowerCase()}`}`,
            },
          }}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </div>
      <div className="scrub-ends small muted" aria-hidden="true">
        <span>{first?.location ?? first?.event_name}</span>
        <span>{end?.location ?? end?.event_name}</span>
      </div>
    </div>
  )
}
