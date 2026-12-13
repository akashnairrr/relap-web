import Box from "@mui/material/Box"
import Stack from "@mui/material/Stack"

import { tokens } from "@/theme/tokens"
import type { SimResult } from "@/types/relap"

const W = 760
const H = 360
const PAD = { l: 34, r: 46, t: 12, b: 28 }

const chartSx = { "& svg text": { fill: tokens.muted, fontSize: 12, fontFamily: "var(--font-body)" } }
const legendSx = {
  flexWrap: "wrap",
  gap: 2,
  mt: 1,
  fontSize: 13,
  color: tokens.muted,
  "& i": { display: "inline-block", width: 18, mr: 0.75, verticalAlign: "middle", borderTop: "3px solid" },
} as const

/** Position by lap for every car; the edited driver highlighted, their real race dashed behind. */
export function PositionChart({ result, totalLaps }: { result: SimResult; totalLaps: number }) {
  const others = Object.entries(result.positions).filter(([c]) => c !== result.driver)
  const maxPos = others.length + 1
  const x = (lap: number) => PAD.l + ((lap - 1) / Math.max(totalLaps - 1, 1)) * (W - PAD.l - PAD.r)
  const y = (p: number) => PAD.t + ((p - 1) / Math.max(maxPos - 1, 1)) * (H - PAD.t - PAD.b)

  const path = (series: (number | null)[]) => {
    let d = ""
    let pen = false
    series.forEach((p, i) => {
      if (p == null) {
        pen = false
        return
      }
      d += `${pen ? "L" : "M"}${x(i + 1).toFixed(1)},${y(p).toFixed(1)}`
      pen = true
    })
    return d
  }

  const me = result.driver
  const mine = result.positions[me] ?? { real: [], sim: [] }
  const lastSim = [...mine.sim].reverse().find((p) => p != null)
  const ticks = Array.from({ length: Math.floor(totalLaps / 5) + 1 }, (_, i) => Math.max(1, i * 5))

  return (
    <Box sx={chartSx}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Position by lap">
        {Array.from({ length: maxPos }, (_, i) => i + 1)
          .filter((p) => p === 1 || p % 5 === 0)
          .map((p) => (
            <g key={p}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(p)} y2={y(p)} stroke={tokens.line} />
              <text x={PAD.l - 8} y={y(p) + 4} textAnchor="end">
                P{p}
              </text>
            </g>
          ))}
        {ticks.map((t) => (
          <text key={t} x={x(t)} y={H - 8} textAnchor="middle">
            {t}
          </text>
        ))}
        {others.map(([c, p]) => (
          <path key={c} d={path(p.sim)} fill="none" stroke={tokens.field} strokeWidth={1.2} />
        ))}
        <path d={path(mine.real)} fill="none" stroke={tokens.real} strokeWidth={2} strokeDasharray="5 4" />
        <path d={path(mine.sim)} fill="none" stroke={tokens.brand} strokeWidth={3} />
        {lastSim != null && (
          <text x={W - PAD.r + 6} y={y(lastSim) + 4} style={{ fill: tokens.brand, fontWeight: 700 }}>
            {me}
          </text>
        )}
      </svg>
      <Stack direction="row" sx={legendSx}>
        <span>
          <i style={{ borderColor: tokens.brand }} />
          {result.driver_name}, what-if
        </span>
        <span>
          <i style={{ borderColor: tokens.real, borderTopStyle: "dashed" }} />
          {result.driver_name}, real race
        </span>
        <span>
          <i style={{ borderColor: tokens.field }} />
          Everyone else
        </span>
      </Stack>
    </Box>
  )
}
