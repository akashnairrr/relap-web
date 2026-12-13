"use client"

import ButtonBase from "@mui/material/ButtonBase"
import { useRef, useState } from "react"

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

/**
 * The strategy as tyre blocks on a lap timeline. Drag a white handle to move a stop, or use the stepper,
 * the arrow keys or a screen reader: every drag has a button or key that does the same thing.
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
      <div className="lbl">Real race</div>
      <div className="ghost">
        <StintBar stints={realStints} totalLaps={totalLaps} label="Real strategy" />
      </div>
      <div className="lbl">Your call · drag a white handle or use the buttons below</div>
      <div className="lane" ref={lane}>
        {stints.map((s, i) => {
          const span = s.end_lap - s.start_lap + 1
          return (
            <div
              key={`b${i}`}
              aria-hidden="true"
              className={`blk tyre-${s.compound}`}
              style={{
                left: pct(s.start_lap - 1),
                width: `calc(${pct(span)} - 2px)`,
                backgroundColor: compoundColour(s.compound),
                color: compoundText(s.compound),
              }}
            >
              {span / totalLaps > 0.12 ? `${compoundLetter(s.compound)} · ${span}` : compoundLetter(s.compound)}
            </div>
          )
        })}
        {stints.slice(0, -1).map((s, i) => {
          const stop = i + 1
          const r = range(stop)
          return (
            <ButtonBase
              key={`h${i}`}
              type="button"
              role="slider"
              className={`hdl ${cur === stop ? "sel" : ""}`}
              style={{ left: pct(s.end_lap) }}
              aria-label={`Pit stop ${stop}`}
              aria-valuemin={r.lo}
              aria-valuemax={r.hi}
              aria-valuenow={s.end_lap}
              aria-valuetext={`pit on lap ${s.end_lap} of ${laps}`}
              onKeyDown={onKey(stop)}
              onClick={() => setSel(stop)}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                dragging.current = stop
                setSel(stop)
                onBegin()
              }}
              onPointerMove={(e) => {
                if (dragging.current !== stop) return
                const lap = lapFromX(e.clientX)
                if (lap !== s.end_lap) move(stop, lap)
              }}
              onPointerUp={() => (dragging.current = null)}
              onPointerCancel={() => (dragging.current = null)}
            >
              <i />
            </ButtonBase>
          )
        })}
      </div>
      <div className="ruler" aria-hidden="true">
        <span>Lap 1</span>
        <span>{Math.round(totalLaps / 2)}</span>
        <span>{totalLaps}</span>
      </div>

      <div className="sheet">
        <div className="seg" role="group" aria-label="What to edit">
          <ButtonBase type="button" aria-pressed={cur === 0} onClick={() => setSel(0)}>
            Start
          </ButtonBase>
          {stints.slice(0, -1).map((_, i) => (
            <ButtonBase key={i} type="button" aria-pressed={cur === i + 1} onClick={() => setSel(i + 1)}>
              Stop {i + 1}
            </ButtonBase>
          ))}
        </div>

        {cur > 0 && pitLap !== undefined && (
          <div className="stepper">
            <ButtonBase
              type="button"
              aria-label={`Pit stop ${cur} one lap earlier`}
              disabled={pitLap <= lo}
              onClick={() => {
                onBegin()
                move(cur, pitLap - 1)
              }}
            >
              −
            </ButtonBase>
            <div className="v" aria-live="polite">
              <div className="num">{pitLap}</div>
              <div className="small muted">pit lap</div>
            </div>
            <ButtonBase
              type="button"
              aria-label={`Pit stop ${cur} one lap later`}
              disabled={pitLap >= hi}
              onClick={() => {
                onBegin()
                move(cur, pitLap + 1)
              }}
            >
              +
            </ButtonBase>
          </div>
        )}

        <div className="small muted" style={{ margin: "8px 0 6px" }} id="tyre-pick">
          {cur === 0 ? "Starting tyres" : `Tyres after stop ${cur}`}
        </div>
        <div className="tyres" role="group" aria-labelledby="tyre-pick">
          {compounds.map((c) => (
            <ButtonBase
              key={c}
              type="button"
              className={`tyre-${c}`}
              aria-pressed={editing?.compound === c}
              style={{ backgroundColor: compoundColour(c), color: compoundText(c) }}
              onClick={() => {
                if (editing?.compound === c) return
                onBegin()
                onChange(setCompound(stints, cur, c))
              }}
            >
              {compoundLetter(c)} · {titleCase(c)}
              {estimatedCompounds.includes(c) ? (
                <small>estimated</small>
              ) : (
                !compoundsRun.includes(c) && <small>from other cars</small>
              )}
            </ButtonBase>
          ))}
        </div>
        {needsTwo && kinds < 2 && (
          <p className="warn">Without wet-weather tyres, the rules need two different dry tyres.</p>
        )}

        <div className="actions">
          <ButtonBase
            type="button"
            className="btn"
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
          </ButtonBase>
          <ButtonBase
            type="button"
            className="btn"
            disabled={cur === 0}
            onClick={() => {
              onBegin()
              onChange(removeStop(stints, cur - 1))
              setSel(Math.max(0, Math.min(cur, stops - 1)))
            }}
          >
            Remove stop
          </ButtonBase>
          <ButtonBase type="button" className="btn" disabled={!props.canUndo} onClick={props.onUndo}>
            Undo
          </ButtonBase>
          <ButtonBase type="button" className="btn" disabled={!props.changed} onClick={props.onReset}>
            Reset
          </ButtonBase>
        </div>
      </div>
    </div>
  )
}
