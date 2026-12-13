"use client"

import ChevronLeftRounded from "@mui/icons-material/ChevronLeftRounded"
import ChevronRightRounded from "@mui/icons-material/ChevronRightRounded"
import IconButton from "@mui/material/IconButton"
import Slider from "@mui/material/Slider"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"

import { tokens } from "@/theme/tokens"
import type { RaceSummary } from "@/types/relap"
import { isReady, UNAVAILABLE } from "@/utils/raceStatus"

/**
 * Slide through a season's races. It's a slider underneath, so arrow keys, Home/End and screen readers work as on
 * any slider, with previous and next buttons beside it. Bright marks are races that are ready to open.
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
  const valueText = (i: number) => {
    const r = races[i]
    if (!r) return ""
    return `Round ${r.round}, ${r.event_name}${r.status === "ready" ? "" : `, ${UNAVAILABLE[r.status].label.toLowerCase()}`}`
  }
  const dim = Object.fromEntries(
    races.flatMap((r, i) =>
      isReady(r) ? [] : [[`& .MuiSlider-mark[data-index="${i}"]`, { backgroundColor: tokens.line }]]
    )
  )

  return (
    <div>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
        <Typography variant="kicker" color="text.secondary" id="scrub-label">
          Round {current.round} of {end?.round ?? races.length}
        </Typography>
        <Stack direction="row">
          <IconButton aria-label="Previous race" disabled={index === 0} onClick={() => onChange(index - 1)}>
            <ChevronLeftRounded />
          </IconButton>
          <IconButton aria-label="Next race" disabled={index === last} onClick={() => onChange(index + 1)}>
            <ChevronRightRounded />
          </IconButton>
        </Stack>
      </Stack>
      <Slider
        value={index}
        min={0}
        max={last}
        step={1}
        marks
        track="normal"
        aria-labelledby="scrub-label"
        getAriaValueText={valueText}
        onChange={(_, v) => onChange(v)}
        sx={{
          mx: 1,
          width: "calc(100% - 16px)",
          "& .MuiSlider-mark": { width: 6, height: 6, borderRadius: 3 },
          ...dim,
        }}
      />
      <Stack direction="row" aria-hidden="true" sx={{ justifyContent: "space-between" }}>
        <Typography variant="caption" color="text.secondary">
          {first?.location ?? first?.event_name}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {end?.location ?? end?.event_name}
        </Typography>
      </Stack>
    </div>
  )
}
