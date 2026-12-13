import Table from "@mui/material/Table"
import TableBody from "@mui/material/TableBody"
import TableCell from "@mui/material/TableCell"
import TableHead from "@mui/material/TableHead"
import TableRow from "@mui/material/TableRow"
import type { SimResult } from "@/types/relap"

export function Classification({ result }: { result: SimResult }) {
  return (
    <div className="scroll">
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>What-if</TableCell>
            <TableCell className="l">Driver</TableCell>
            <TableCell>Real</TableCell>
            <TableCell>Move</TableCell>
            <TableCell className="l">Result</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {result.classification.map((r) => {
            const move = r.real_position - r.sim_position
            const me = r.code === result.driver
            return (
              <TableRow key={r.code} style={me ? { color: "var(--accent)", fontWeight: 600 } : undefined}>
                <TableCell>P{r.sim_position}</TableCell>
                <TableCell className="l">
                  {r.name} <span className="muted">{r.team}</span>
                </TableCell>
                <TableCell>P{r.real_position}</TableCell>
                <TableCell className={move > 0 ? "up" : move < 0 ? "down" : ""}>
                  {move > 0 ? `▲${move}` : move < 0 ? `▼${-move}` : "–"}
                </TableCell>
                <TableCell className="l muted">{r.status}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
