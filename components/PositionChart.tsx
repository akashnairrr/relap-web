import type { SimResult } from "@/lib/api";

const W = 760;
const H = 360;
const PAD = { l: 34, r: 46, t: 12, b: 28 };

/** Position by lap for every car; the edited driver highlighted, their real race dashed behind. */
export function PositionChart({ result, totalLaps }: { result: SimResult; totalLaps: number }) {
  const cars = Object.keys(result.positions);
  const maxPos = cars.length;
  const x = (lap: number) => PAD.l + ((lap - 1) / Math.max(totalLaps - 1, 1)) * (W - PAD.l - PAD.r);
  const y = (p: number) => PAD.t + ((p - 1) / Math.max(maxPos - 1, 1)) * (H - PAD.t - PAD.b);

  const path = (series: (number | null)[]) => {
    let d = "";
    let pen = false;
    series.forEach((p, i) => {
      if (p == null) {
        pen = false;
        return;
      }
      d += `${pen ? "L" : "M"}${x(i + 1).toFixed(1)},${y(p).toFixed(1)}`;
      pen = true;
    });
    return d;
  };

  const me = result.driver;
  const mine = result.positions[me];
  const lastSim = [...mine.sim].reverse().find((p) => p != null);
  const ticks = Array.from({ length: Math.floor(totalLaps / 5) + 1 }, (_, i) => Math.max(1, i * 5));

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Position by lap">
        {Array.from({ length: maxPos }, (_, i) => i + 1)
          .filter((p) => p === 1 || p % 5 === 0)
          .map((p) => (
            <g key={p}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(p)} y2={y(p)} stroke="#2a313c" />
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
        {cars
          .filter((c) => c !== me)
          .map((c) => (
            <path key={c} d={path(result.positions[c].sim)} fill="none" stroke="#4a5360" strokeWidth={1.2} />
          ))}
        <path d={path(mine.real)} fill="none" stroke="#9aa3ad" strokeWidth={2} strokeDasharray="5 4" />
        <path d={path(mine.sim)} fill="none" stroke="var(--accent)" strokeWidth={3} />
        {lastSim != null && (
          <text x={W - PAD.r + 6} y={y(lastSim) + 4} style={{ fill: "var(--accent)", fontWeight: 700 }}>
            {me}
          </text>
        )}
      </svg>
      <div className="legend">
        <span>
          <i style={{ borderColor: "var(--accent)" }} />
          {result.driver_name}, what-if
        </span>
        <span>
          <i style={{ borderColor: "#9aa3ad", borderTopStyle: "dashed" }} />
          {result.driver_name}, real race
        </span>
        <span>
          <i style={{ borderColor: "#4a5360" }} />
          Everyone else
        </span>
      </div>
    </div>
  );
}
