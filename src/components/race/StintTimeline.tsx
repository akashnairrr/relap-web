"use client"

import AddRounded from "@mui/icons-material/AddRounded"
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded"
import RemoveRounded from "@mui/icons-material/RemoveRounded"
import RestartAltRounded from "@mui/icons-material/RestartAltRounded"
import UndoRounded from "@mui/icons-material/UndoRounded"
import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import IconButton from "@mui/material/IconButton"
import Slider from "@mui/material/Slider"
import Stack from "@mui/material/Stack"
import ToggleButton from "@mui/material/ToggleButton"
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup"
import Typography from "@mui/material/Typography"
import { useRef, useState } from "react"

import { tokens } from "@/theme/tokens"
import type { StintIn } from "@/types/relap"
import { compoundColour, compoundLetter, compoundText, isWet, titleCase } from "@/utils/compounds"
import { addStop, removeStop, setCompound, setPitLap } from "@/utils/strategy"

import { StintBar } from "./StintBar"

type Props = {
  stints: StintIn[]
  realStints: StintIn[]
  /** Laps in the race, for the scale. The driver's own laps are where their last stint ends. */
  totalLaps: number
  compounds: string[]
  compoundsRun: string[]
  /** Compounds nobody ran in this race: their pace and wear are estimated. */
  estimatedCompounds: string[]
  /** Called before a change starts (a drag, a key press, a button), so the page can keep an undo step. */
  onBegin: () => void
  onChange: (stints: StintIn[]) => void
  onUndo: () => void
  canUndo: boolean
  onReset: () => void
  changed: boolean
}

const MAX_STINTS = 5

/** A tyre drawn like its sidewall: the compound's colour as a ring, the letter in the middle. */
function TyreMark({ compound, size = 34 }: { compound: string; size?: number }) {
  const c = compoundColour(compound)
  return (
    <Box
      aria-hidden="true"
      sx={{
        width: size,
        height: size,
        flex: "none",
        borderRadius: "50%",
        display: "grid",
        placeItems: "center",
        bgcolor: "#16181d",
        border: `${Math.round(size / 7)}px solid ${c}`,
        boxShadow: `inset 0 0 0 2px #0b0d12, 0 0 0 1px ${tokens.line}`,
        fontFamily: "var(--font-display)",
        fontWeight: 800,
        fontStyle: "italic",
        fontSize: size * 0.38,
        color: "#f2f2f2",
      }}
    >
      {compoundLetter(compound)}
    </Box>
  )
}

/**
 * The strategy as tyre blocks on a lap timeline. Drag a white handle to move a stop, or use the slider, the
 * stepper, the arrow keys or a screen reader: every drag has a button or key that does the same thing.
 */
export function StintTimeline(props: Props) {
  const { stints, realStints, totalLaps, compounds, compoundsRun, estimatedCompounds, onBegin, onChange } = props
  const [sel, setSel] = useState(0) // 0 = starting tyres, i = stop i (the end of stint i - 1)
  const lane = useRef<HTMLDivElement>(null)
  const dragging = useRef<number | null>(null)
  const laps = stints.at(-1)?.end_lap ?? totalLaps
  const stops = stints.length - 1
  const cur = Math.min(sel, stops)
  const pct = (lap: number) => `${((lap / totalLaps) * 100).toFixed(3)}%`

  const move = (stop: number, lap: number) => onChange(setPitLap(stints, stop - 1, lap))
  const range = (stop: number) => {
    const s = stints[stop - 1]
    const n = stints[stop]
    return { lo: s?.start_lap ?? 1, hi: (n?.end_lap ?? laps) - 1 }
  }
  const lapFromX = (clientX: number) => {
    const r = lane.current?.getBoundingClientRect()
    if (!r || r.width === 0) return 0
    return Math.round(((clientX - r.left) / r.width) * totalLaps)
  }

  const onKey = (stop: number) => (e: React.KeyboardEvent) => {
    const lap = stints[stop - 1]?.end_lap ?? 0
    const { lo, hi } = range(stop)
    const to: Record<string, number> = {
      ArrowLeft: lap - 1,
      ArrowDown: lap - 1,
      ArrowRight: lap + 1,
      ArrowUp: lap + 1,
      PageDown: lap - 5,
      PageUp: lap + 5,
      Home: lo,
      End: hi,
    }
    const next = to[e.key]
    if (next === undefined) return
    e.preventDefault()
    setSel(stop)
    onBegin()
    move(stop, next)
  }

  const editing = stints[cur] // the stint after the selected stop (or the first stint)
  const pitLap = cur > 0 ? stints[cur - 1]?.end_lap : undefined
  const { lo, hi } = cur > 0 ? range(cur) : { lo: 0, hi: 0 }
  const kinds = new Set(stints.map((s) => s.compound)).size
  // Running wet-weather tyres lifts the two-compound rule.
  const needsTwo = !stints.some((s) => isWet(s.compound))

  return (
    <div>
      <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 0.5 }}>
        Real race
      </Typography>
      <Box sx={{ opacity: 0.55, mb: 1.5 }}>
        <StintBar stints={realStints} totalLaps={totalLaps} label="Real strategy" height={14} />
      </Box>
      <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 0.5 }}>
        Your call · drag a white handle or use the controls below
      </Typography>
      <Box
        ref={lane}
        sx={{ position: "relative", height: 52, borderRadius: 3, bgcolor: tokens.bg, touchAction: "none" }}
      >
        {stints.map((s, i) => {
          const span = s.end_lap - s.start_lap + 1
          const active = i === cur
          return (
            <Box
              key={`b${i}`}
              aria-hidden="true"
              className={`tyre-${s.compound}`}
              onClick={() => setSel(i)}
              sx={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: pct(s.start_lap - 1),
                width: `calc(${pct(span)} - 3px)`,
                borderRadius: 2.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontStyle: "italic",
                fontSize: 16,
                cursor: "pointer",
                overflow: "hidden",
                whiteSpace: "nowrap",
                backgroundColor: compoundColour(s.compound),
                color: compoundText(s.compound),
                outline: active ? `2px solid ${tokens.text}` : "none",
                outlineOffset: 2,
                transition: "left 120ms ease, width 120ms ease",
              }}
            >
              {span / totalLaps > 0.12 ? `${compoundLetter(s.compound)} · ${span}` : compoundLetter(s.compound)}
            </Box>
          )
        })}
        {stints.slice(0, -1).map((s, i) => {
          const stop = i + 1
          const r = range(stop)
          const on = cur === stop
          return (
            <Box
              component="button"
              key={`h${i}`}
              type="button"
              role="slider"
              aria-label={`Pit stop ${stop}`}
              aria-valuemin={r.lo}
              aria-valuemax={r.hi}
              aria-valuenow={s.end_lap}
              aria-valuetext={`pit on lap ${s.end_lap} of ${laps}`}
              onKeyDown={onKey(stop)}
              onClick={() => setSel(stop)}
              onPointerDown={(e: React.PointerEvent<HTMLButtonElement>) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                dragging.current = stop
                setSel(stop)
                onBegin()
              }}
              onPointerMove={(e: React.PointerEvent<HTMLButtonElement>) => {
                if (dragging.current !== stop) return
                const lap = lapFromX(e.clientX)
                if (lap !== s.end_lap) move(stop, lap)
              }}
              onPointerUp={() => (dragging.current = null)}
              onPointerCancel={() => (dragging.current = null)}
              sx={{
                position: "absolute",
                top: -6,
                bottom: -6,
                left: pct(s.end_lap),
                width: 44,
                ml: "-23.5px",
                p: 0,
                border: 0,
                background: "transparent",
                cursor: "ew-resize",
                touchAction: "none",
                display: "grid",
                placeItems: "center",
                zIndex: 2,
                transition: "left 120ms ease",
                "& > i": {
                  display: "block",
                  width: on ? 10 : 8,
                  height: "100%",
                  borderRadius: 5,
                  bgcolor: "#fff",
                  border: `2px solid ${on ? tokens.brand : tokens.bg}`,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.5)",
                },
                "&:focus-visible": { outline: `3px solid ${tokens.brand}`, outlineOffset: 0, borderRadius: 2 },
              }}
            >
              <i />
            </Box>
          )
        })}
      </Box>
      <Stack
        direction="row"
        aria-hidden="true"
        sx={{ justifyContent: "space-between", mt: 0.5, color: "text.secondary", fontSize: 12 }}
      >
        <span>Lap 1</span>
        <span>{Math.round(totalLaps / 2)}</span>
        <span>{totalLaps}</span>
      </Stack>

      <Box
        sx={{ mt: 2, p: { xs: 1.5, sm: 2 }, borderRadius: 4, bgcolor: tokens.bg, border: `1px solid ${tokens.line}` }}
      >
        <ToggleButtonGroup
          value={cur}
          exclusive
          size="small"
          aria-label="What to edit"
          onChange={(_, v: number | null) => v !== null && setSel(v)}
          sx={{ bgcolor: tokens.paper }}
        >
          <ToggleButton value={0}>Start</ToggleButton>
          {stints.slice(0, -1).map((_, i) => (
            <ToggleButton key={i} value={i + 1}>
              Stop {i + 1}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        {cur > 0 && pitLap !== undefined && (
          <Box sx={{ mt: 2 }}>
            <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 2 }}>
              <IconButton
                aria-label={`Pit stop ${cur} one lap earlier`}
                disabled={pitLap <= lo}
                onClick={() => {
                  onBegin()
                  move(cur, pitLap - 1)
                }}
                sx={{ border: `1px solid ${tokens.lineStrong}`, width: 52, height: 52 }}
              >
                <RemoveRounded />
              </IconButton>
              <Box sx={{ textAlign: "center" }} aria-live="polite">
                <Typography variant="display" component="div" sx={{ fontSize: 56 }}>
                  {pitLap}
                </Typography>
                <Typography variant="kicker" color="text.secondary" component="div">
                  pit lap
                </Typography>
              </Box>
              <IconButton
                aria-label={`Pit stop ${cur} one lap later`}
                disabled={pitLap >= hi}
                onClick={() => {
                  onBegin()
                  move(cur, pitLap + 1)
                }}
                sx={{ border: `1px solid ${tokens.lineStrong}`, width: 52, height: 52 }}
              >
                <AddRounded />
              </IconButton>
            </Stack>
            <Slider
              value={pitLap}
              min={lo}
              max={Math.max(hi, lo + 1)}
              step={1}
              aria-label={`Pit lap for stop ${cur}`}
              getAriaValueText={(v) => `lap ${v}`}
              valueLabelDisplay="auto"
              onMouseDown={onBegin}
              onTouchStart={onBegin}
              onKeyDown={onBegin}
              onChange={(_, v) => v !== pitLap && move(cur, v)}
              sx={{ mt: 1 }}
            />
            <Stack direction="row" sx={{ justifyContent: "space-between", mt: -0.5 }}>
              <Typography variant="caption" color="text.secondary">
                Lap {lo}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Lap {hi}
              </Typography>
            </Stack>
          </Box>
        )}

        <Typography variant="kicker" color="text.secondary" component="div" sx={{ mt: 2, mb: 1 }} id="tyre-pick">
          {cur === 0 ? "Starting tyres" : `Tyres after stop ${cur}`}
        </Typography>
        <Box
          role="group"
          aria-labelledby="tyre-pick"
          sx={{ display: "grid", gap: 1, gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))" }}
        >
          {compounds.map((c) => {
            const on = editing?.compound === c
            return (
              <ToggleButton
                key={c}
                value={c}
                selected={on}
                className={`tyre-${c}`}
                onClick={() => {
                  if (on) return
                  onBegin()
                  onChange(setCompound(stints, cur, c))
                }}
                sx={{
                  justifyContent: "flex-start",
                  gap: 1.25,
                  borderRadius: 3,
                  py: 1,
                  border: `1.5px solid ${on ? tokens.brand : tokens.line}`,
                  color: tokens.text,
                  textAlign: "left",
                  "&.Mui-selected, &.Mui-selected:hover": { bgcolor: "rgba(255,201,6,0.08)", color: tokens.text },
                }}
              >
                <TyreMark compound={c} />
                <Box component="span" sx={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
                  <span>{titleCase(c)}</span>
                  {estimatedCompounds.includes(c) ? (
                    <Typography component="small" variant="caption" color="text.secondary">
                      estimated
                    </Typography>
                  ) : (
                    !compoundsRun.includes(c) && (
                      <Typography component="small" variant="caption" color="text.secondary">
                        from other cars
                      </Typography>
                    )
                  )}
                </Box>
              </ToggleButton>
            )
          })}
        </Box>
        {needsTwo && kinds < 2 && (
          <Alert severity="warning" variant="outlined" sx={{ mt: 1.5 }}>
            Without wet-weather tyres, the rules need two different dry tyres.
          </Alert>
        )}

        <Stack direction="row" sx={{ gap: 1, mt: 2, flexWrap: "wrap" }}>
          <Button
            variant="contained"
            size="small"
            startIcon={<AddRounded />}
            disabled={stints.length >= MAX_STINTS}
            onClick={() => {
              const next = addStop(stints, compounds, laps)
              if (next.length === stints.length) return
              onBegin()
              onChange(next)
              setSel(next.length - 1)
            }}
          >
            Add stop
          </Button>
          <Button
            variant="outlined"
            color="inherit"
            size="small"
            startIcon={<DeleteOutlineRounded />}
            disabled={cur === 0}
            onClick={() => {
              onBegin()
              onChange(removeStop(stints, cur - 1))
              setSel(Math.max(0, Math.min(cur, stops - 1)))
            }}
          >
            Remove stop
          </Button>
          <Box sx={{ flex: 1 }} />
          <Button
            variant="text"
            color="inherit"
            size="small"
            startIcon={<UndoRounded />}
            disabled={!props.canUndo}
            onClick={props.onUndo}
          >
            Undo
          </Button>
          <Button
            variant="text"
            color="inherit"
            size="small"
            startIcon={<RestartAltRounded />}
            disabled={!props.changed}
            onClick={props.onReset}
          >
            Reset
          </Button>
        </Stack>
      </Box>
    </div>
  )
}
