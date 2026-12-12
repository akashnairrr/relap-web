import type { SimResult } from "@/types/relap"
import { titleCase } from "@/utils/compounds"

const fmt = (t: number) => {
  const m = Math.floor(t / 60)
  const s = t - m * 60
  return m ? `${m}:${s.toFixed(3).padStart(6, "0")}` : s.toFixed(3)
}

const tyre = (c: string | null, age: number | null) => (c ? `${titleCase(c).charAt(0)} ${age ?? ""}` : "–")

export function LapTable({ result }: { result: SimResult }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            <th>Lap</th>
            <th className="l">Track</th>
            <th>Tyre real</th>
            <th>Tyre what-if</th>
            <th>Real</th>
            <th>What-if</th>
            <th>Diff</th>
            <th>Pos real</th>
            <th>Pos what-if</th>
          </tr>
        </thead>
        <tbody>
          {result.laps.map((r) => {
            const pit = r.real_pit || r.sim_pit
            const neutral = r.status === "sc" || r.status === "vsc" || r.status === "red"
            return (
              <tr key={r.lap} className={`${pit ? "pit" : ""} ${neutral ? "sc" : ""}`}>
                <td>{r.lap}</td>
                <td className="l">
                  {neutral ? r.status.toUpperCase() : ""}
                  {r.held_by ? ` behind ${r.held_by}` : ""}
                </td>
                <td>
                  {tyre(r.real_compound, r.real_tyre_age)}
                  {r.real_pit ? ` (${r.real_pit})` : ""}
                </td>
                <td>
                  {tyre(r.sim_compound, r.sim_tyre_age)}
                  {r.sim_pit ? ` (${r.sim_pit})` : ""}
                </td>
                <td>{fmt(r.real_lap_time)}</td>
                <td>{fmt(r.sim_lap_time)}</td>
                <td className={r.diff < -0.0005 ? "up" : r.diff > 0.0005 ? "down" : ""}>
                  {Math.abs(r.diff) < 0.0005 ? "–" : `${r.diff > 0 ? "+" : ""}${r.diff.toFixed(3)}`}
                </td>
                <td>{r.real_position ?? "–"}</td>
                <td>{r.sim_position ?? "–"}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
