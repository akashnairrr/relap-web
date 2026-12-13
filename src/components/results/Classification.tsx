import Table from "@mui/material/Table"
import TableBody from "@mui/material/TableBody"
import TableCell from "@mui/material/TableCell"
import TableContainer from "@mui/material/TableContainer"
import TableHead from "@mui/material/TableHead"
import TableRow from "@mui/material/TableRow"
import Typography from "@mui/material/Typography"

import { TeamDot } from "@/components/ui/TeamDot"
import { tokens } from "@/theme/tokens"
import type { SimResult } from "@/types/relap"

export function Classification({ result }: { result: SimResult }) {
  return (
    <TableContainer>
      <Table size="small" aria-label="Final order">
        <TableHead>
          <TableRow>
            <TableCell>What-if</TableCell>
            <TableCell>Driver</TableCell>
            <TableCell align="right">Real</TableCell>
            <TableCell align="right">Move</TableCell>
            <TableCell>Result</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {result.classification.map((r) => {
            const move = r.real_position - r.sim_position
            const me = r.code === result.driver
            return (
              <TableRow
                key={r.code}
                selected={me}
                sx={me ? { "& td": { color: tokens.brand, fontWeight: 700 } } : undefined}
              >
                <TableCell sx={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16 }}>
                  P{r.sim_position}
                </TableCell>
                <TableCell sx={{ whiteSpace: "nowrap" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <TeamDot team={r.team} />
                    {r.name}
                  </span>{" "}
                  <Typography component="span" variant="body2" color="text.secondary">
                    {r.team}
                  </Typography>
                </TableCell>
                <TableCell align="right">P{r.real_position}</TableCell>
                <TableCell
                  align="right"
                  sx={{ color: move > 0 ? "gain.main" : move < 0 ? "loss.main" : "text.secondary", fontWeight: 600 }}
                >
                  {move > 0 ? `▲${move}` : move < 0 ? `▼${-move}` : "–"}
                </TableCell>
                <TableCell sx={{ color: "text.secondary" }}>{r.status}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
