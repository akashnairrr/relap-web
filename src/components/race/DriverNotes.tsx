import Alert from "@mui/material/Alert"
import Typography from "@mui/material/Typography"

import type { Driver } from "@/types/relap"
import { titleCase } from "@/utils/compounds"

/** What to keep in mind about this driver's data: tyres guessed from lap times, or timing that looks wrong. */
export function DriverNotes({ driver }: { driver: Driver }) {
  const guessed = driver.real_stints.filter((s) => s.estimated)
  if (!guessed.length && !driver.timing_note) return null
  return (
    <Alert severity="info" variant="outlined" role="note" sx={{ mt: 1.5 }}>
      {guessed.map((s) => (
        <Typography key={s.start_lap} variant="body2" sx={{ my: 0.25 }}>
          No tyre was recorded for laps {s.start_lap} to {s.end_lap}, so the {titleCase(s.compound).toLowerCase()} is a
          guess from the lap times.
        </Typography>
      ))}
      {driver.timing_note && (
        <Typography variant="body2" sx={{ my: 0.25 }}>
          {driver.timing_note}
        </Typography>
      )}
    </Alert>
  )
}
