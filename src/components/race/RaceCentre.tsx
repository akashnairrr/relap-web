"use client"

import ButtonBase from "@mui/material/ButtonBase"
import Paper from "@mui/material/Paper"
import { useMemo, useRef, useState } from "react"

import { GapChart } from "@/components/charts/GapChart"
import { PositionChart } from "@/components/charts/PositionChart"
import { Classification } from "@/components/results/Classification"
import { LapTable } from "@/components/results/LapTable"
import type { SimResult } from "@/types/relap"
import { signedSeconds } from "@/utils/format"
import { buildStory, headToHead } from "@/utils/story"

const TABS = ["Story", "Head to head", "Charts", "Final order", "Lap by lap"] as const

/** The what-if race as a match centre: scoreline, then the story, numbers and telemetry in tabs. */
export function RaceCentre({
  result,
  totalLaps,
  pitLoss,
  scFactor,
}: {
  result: SimResult
  totalLaps: number
  pitLoss: number
  scFactor: number
}) {
  const [tab, setTab] = useState(0)
  const [keyOnly, setKeyOnly] = useState(false)
  const [open, setOpen] = useState<Set<number>>(new Set())
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const story = useMemo(() => buildStory(result, pitLoss, scFactor), [result, pitLoss, scFactor])
  const shown = keyOnly ? story.filter((m) => m.key) : story
  const vs = headToHead(result)
  const f = result.final

  const go = (i: number) => {
    const n = (i + TABS.length) % TABS.length
    setTab(n)
    refs.current[n]?.focus()
  }

  return (
    <Paper component="section" className="panel reveal" aria-labelledby="race-h">
      <h2 id="race-h" className="section-title">
        The race
      </h2>
      <div className="scoreline">
        <div>
          <div className="small muted">Real</div>
          <div className="num">P{f.real_position}</div>
        </div>
        <div className="small muted" style={{ textAlign: "center" }}>
          {signedSeconds(f.time_delta)}
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="small muted">Your call</div>
          <div className="num" style={{ color: "var(--accent)" }}>
            <span key={f.sim_position} className="pop">
              P{f.sim_position}
            </span>
          </div>
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="Race views">
        {TABS.map((t, i) => (
          <ButtonBase
            key={t}
            ref={(el) => {
              refs.current[i] = el
            }}
            role="tab"
            id={`tab-${i}`}
            aria-selected={tab === i}
            aria-controls={`panel-${i}`}
            tabIndex={tab === i ? 0 : -1}
            onClick={() => setTab(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(i + 1)
              if (e.key === "ArrowLeft") go(i - 1)
            }}
          >
            {t}
          </ButtonBase>
        ))}
      </div>

      <div key={tab} role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="fade-in">
        {tab === 0 && (
          <>
            <div className="seg" role="group" aria-label="Which moments">
              <ButtonBase type="button" aria-pressed={!keyOnly} onClick={() => setKeyOnly(false)}>
                All moments
              </ButtonBase>
              <ButtonBase type="button" aria-pressed={keyOnly} onClick={() => setKeyOnly(true)}>
                Key moments
              </ButtonBase>
            </div>
            {shown.length === 0 && (
              <p className="small muted">No key moments yet. Change the plan and they show up here.</p>
            )}
            {shown.map((m, i) => {
              const id = story.indexOf(m)
              const isOpen = open.has(id)
              return (
                <ButtonBase
                  key={`${m.lap}-${m.title}-${i}`}
                  type="button"
                  className={`moment ${m.key ? "key" : ""}`}
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpen((s) => {
                      const n = new Set(s)
                      if (n.has(id)) n.delete(id)
                      else n.add(id)
                      return n
                    })
                  }
                >
                  <span className="h">
                    <span className="l">
                      <span className="vh">Lap </span>L{m.lap}
                    </span>
                    <span>
                      <b>{m.title}</b>
                      <span className="small muted">{m.text}</span>
                    </span>
                  </span>
                  <span className="why">
                    <b className="small" style={{ color: "var(--accent)" }}>
                      Why
                    </b>
                    {m.why}
                  </span>
                </ButtonBase>
              )
            })}
            <p className="small muted" style={{ marginTop: 12 }}>
              {result.summary}
            </p>
          </>
        )}

        {tab === 1 && (
          <div className="vs">
            {vs.map((v) => {
              const m = Math.max(v.real, v.mine, 1)
              return (
                <div key={v.label}>
                  <div className="k">
                    <span>Real {v.real}</span>
                    <span>{v.label}</span>
                    <span>{v.mine} yours</span>
                  </div>
                  <div className="b" aria-hidden="true">
                    <i style={{ flex: v.real / m || 0.02, background: "#7d8794" }} />
                    <i style={{ flex: v.mine / m || 0.02, background: "var(--accent)" }} />
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {tab === 2 && (
          <>
            <h3 className="small" style={{ fontFamily: "inherit", fontWeight: 600 }}>
              Position by lap
            </h3>
            <PositionChart result={result} totalLaps={totalLaps} />
            <h3 className="small" style={{ fontFamily: "inherit", fontWeight: 600, marginTop: 16 }}>
              Time against the real race
            </h3>
            <GapChart result={result} totalLaps={totalLaps} />
            <p className="small muted">The tables in Final order and Lap by lap hold the same numbers as text.</p>
          </>
        )}

        {tab === 3 && <Classification result={result} />}
        {tab === 4 && <LapTable result={result} />}
      </div>

      <details className="trust" style={{ marginTop: 14 }}>
        <summary>
          How far to trust this <span className={`badge ${result.confidence.level}`}>{result.confidence.level}</span>
        </summary>
        <ul className="small muted" style={{ margin: 0, paddingLeft: 18 }}>
          {result.confidence.notes.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      </details>
    </Paper>
  )
}
