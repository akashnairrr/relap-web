import Table from "@mui/material/Table"
import TableBody from "@mui/material/TableBody"
import TableCell from "@mui/material/TableCell"
import TableContainer from "@mui/material/TableContainer"
import TableHead from "@mui/material/TableHead"
import TableRow from "@mui/material/TableRow"

import { tokens } from "@/theme/tokens"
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
    <TableContainer sx={{ maxHeight: 520 }}>
      <Table size="small" stickyHeader aria-label="Lap by lap">
        <TableHead>
          <TableRow>
            <TableCell>Lap</TableCell>
            <TableCell>Track</TableCell>
            <TableCell>Tyre real</TableCell>
            <TableCell>Tyre what-if</TableCell>
            <TableCell align="right">Real</TableCell>
            <TableCell align="right">What-if</TableCell>
            <TableCell align="right">Diff</TableCell>
            <TableCell align="right">Pos real</TableCell>
            <TableCell align="right">Pos what-if</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {result.laps.map((r) => {
            const pit = r.real_pit || r.sim_pit
            const neutral = r.status === "sc" || r.status === "vsc" || r.status === "red"
            return (
              <TableRow
                key={r.lap}
                sx={{
                  ...(neutral ? { bgcolor: "rgba(255,201,6,0.06)" } : {}),
                  ...(pit ? { "& td": { fontWeight: 600 } } : {}),
                }}
              >
                <TableCell>{r.lap}</TableCell>
                <TableCell sx={{ whiteSpace: "nowrap", color: neutral ? tokens.brand : "text.secondary" }}>
                  {neutral ? r.status.toUpperCase() : ""}
                  {r.held_by ? ` behind ${r.held_by}` : ""}
                </TableCell>
                <TableCell sx={{ whiteSpace: "nowrap" }}>
                  {tyre(r.real_compound, r.real_tyre_age)}
                  {r.real_pit ? ` (${r.real_pit})` : ""}
                </TableCell>
                <TableCell sx={{ whiteSpace: "nowrap" }}>
                  {tyre(r.sim_compound, r.sim_tyre_age)}
                  {r.sim_pit ? ` (${r.sim_pit})` : ""}
                </TableCell>
                <TableCell align="right">{fmt(r.real_lap_time)}</TableCell>
                <TableCell align="right">{fmt(r.sim_lap_time)}</TableCell>
                <TableCell
                  align="right"
                  sx={{ color: r.diff < -0.0005 ? "gain.main" : r.diff > 0.0005 ? "loss.main" : "text.secondary" }}
                >
                  {Math.abs(r.diff) < 0.0005 ? "–" : `${r.diff > 0 ? "+" : ""}${r.diff.toFixed(3)}`}
                </TableCell>
                <TableCell align="right">{r.real_position ?? "–"}</TableCell>
                <TableCell align="right">{r.sim_position ?? "–"}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
