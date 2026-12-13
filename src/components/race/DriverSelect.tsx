import ListItemText from "@mui/material/ListItemText"
import MenuItem from "@mui/material/MenuItem"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"

import { TeamDot } from "@/components/ui/TeamDot"
import type { Driver } from "@/types/relap"

const outcome = (d: Driver, totalLaps: number) =>
  !d.can_change
    ? `${d.status}, no laps to change`
    : d.laps < totalLaps - 3 || !d.official_position
      ? d.status
      : `finished P${d.official_position}`

/** A labelled driver picker with the team colour beside each name. Drivers with no laps (usually they didn't
 * start) are listed greyed out with the reason, since there's nothing to change. */
export function DriverSelect({
  drivers,
  value,
  totalLaps,
  onChange,
}: {
  drivers: Driver[]
  value: string
  totalLaps: number
  onChange: (code: string) => void
}) {
  const sorted = [...drivers].sort(
    (a, b) => Number(b.can_change) - Number(a.can_change) || (a.official_position ?? 99) - (b.official_position ?? 99)
  )
  const byCode = new Map(drivers.map((d) => [d.code, d]))
  return (
    <TextField
      select
      fullWidth
      label="Driver"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      slotProps={{
        select: {
          renderValue: (code) => {
            const d = byCode.get(code as string)
            if (!d) return ""
            return (
              <Stack direction="row" sx={{ alignItems: "center", gap: 1.25 }}>
                <TeamDot team={d.team} size={12} />
                <Typography component="span" sx={{ fontWeight: 600 }} noWrap>
                  {d.name}
                </Typography>
                <Typography component="span" variant="body2" color="text.secondary" noWrap>
                  {d.team} · {outcome(d, totalLaps)}
                </Typography>
              </Stack>
            )
          },
          MenuProps: { slotProps: { paper: { sx: { maxHeight: 420 } } } },
        },
      }}
    >
      {sorted.map((d) => (
        <MenuItem key={d.code} value={d.code} disabled={!d.can_change} sx={{ gap: 1.5, minHeight: 48 }}>
          <TeamDot team={d.team} size={12} />
          <ListItemText
            primary={d.name}
            secondary={`${d.team} · ${outcome(d, totalLaps)}`}
            slotProps={{ primary: { sx: { fontWeight: 600 } } }}
          />
        </MenuItem>
      ))}
    </TextField>
  )
}
