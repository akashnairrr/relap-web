import Table from "@mui/material/Table"
import TableBody from "@mui/material/TableBody"
import TableCell from "@mui/material/TableCell"
import TableHead from "@mui/material/TableHead"
import TableRow from "@mui/material/TableRow"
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
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Lap</TableCell>
            <TableCell className="l">Track</TableCell>
            <TableCell>Tyre real</TableCell>
            <TableCell>Tyre what-if</TableCell>
            <TableCell>Real</TableCell>
            <TableCell>What-if</TableCell>
            <TableCell>Diff</TableCell>
            <TableCell>Pos real</TableCell>
            <TableCell>Pos what-if</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {result.laps.map((r) => {
            const pit = r.real_pit || r.sim_pit
            const neutral = r.status === "sc" || r.status === "vsc" || r.status === "red"
            return (
              <TableRow key={r.lap} className={`${pit ? "pit" : ""} ${neutral ? "sc" : ""}`}>
                <TableCell>{r.lap}</TableCell>
                <TableCell className="l">
                  {neutral ? r.status.toUpperCase() : ""}
                  {r.held_by ? ` behind ${r.held_by}` : ""}
                </TableCell>
                <TableCell>
                  {tyre(r.real_compound, r.real_tyre_age)}
                  {r.real_pit ? ` (${r.real_pit})` : ""}
                </TableCell>
                <TableCell>
                  {tyre(r.sim_compound, r.sim_tyre_age)}
                  {r.sim_pit ? ` (${r.sim_pit})` : ""}
                </TableCell>
                <TableCell>{fmt(r.real_lap_time)}</TableCell>
                <TableCell>{fmt(r.sim_lap_time)}</TableCell>
                <TableCell className={r.diff < -0.0005 ? "up" : r.diff > 0.0005 ? "down" : ""}>
                  {Math.abs(r.diff) < 0.0005 ? "–" : `${r.diff > 0 ? "+" : ""}${r.diff.toFixed(3)}`}
                </TableCell>
                <TableCell>{r.real_position ?? "–"}</TableCell>
                <TableCell>{r.sim_position ?? "–"}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
