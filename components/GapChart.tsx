import type { SimResult } from "@/lib/api";

const W = 760;
const H = 220;
const PAD = { l: 44, r: 12, t: 12, b: 28 };

/** The edited driver's race time against their real race, lap by lap (negative = ahead of reality). */
export function GapChart({ result, totalLaps }: { result: SimResult; totalLaps: number }) {
  const vals = result.laps.map((r) => r.gap_to_real);
  const lo = Math.min(-1, ...vals);
  const hi = Math.max(1, ...vals);
  const x = (lap: number) => PAD.l + ((lap - 1) / Math.max(totalLaps - 1, 1)) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + ((hi - v) / (hi - lo)) * (H - PAD.t - PAD.b);
  const d = result.laps.map((r, i) => `${i ? "L" : "M"}${x(r.lap).toFixed(1)},${y(r.gap_to_real).toFixed(1)}`).join("");
  const step = Math.max(1, Math.ceil((hi - lo) / 5));
  const ticks: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Time against the real race">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke={t === 0 ? "#9aa3ad" : "#2a313c"} />
            <text x={PAD.l - 6} y={y(t) + 4} textAnchor="end">
              {t > 0 ? `+${t}` : t}s
            </text>
          </g>
        ))}
        {result.laps
          .filter((r) => r.sim_pit === "in" || r.real_pit === "in")
          .map((r) => (
            <line
              key={`p${r.lap}`}
              x1={x(r.lap)}
              x2={x(r.lap)}
              y1={PAD.t}
              y2={H - PAD.b}
              stroke={r.sim_pit === "in" ? "var(--accent)" : "#9aa3ad"}
              strokeDasharray="2 3"
            />
          ))}
        <path d={d} fill="none" stroke="var(--accent-2)" strokeWidth={2.5} />
      </svg>
      <div className="legend">
        <span>Below zero: ahead of where they really were. Dotted lines: stops (teal what-if, grey real).</span>
      </div>
    </div>
  );
}
