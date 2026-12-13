import type { Driver } from "@/types/relap"
import { titleCase } from "@/utils/compounds"

/** What to keep in mind about this driver's data: tyres guessed from lap times, or timing that looks wrong. */
export function DriverNotes({ driver }: { driver: Driver }) {
  const guessed = driver.real_stints.filter((s) => s.estimated)
  if (!guessed.length && !driver.timing_note) return null
  return (
    <div className="small muted" role="note">
      {guessed.map((s) => (
        <p key={s.start_lap} style={{ margin: "4px 0" }}>
          No tyre was recorded for laps {s.start_lap} to {s.end_lap}, so the {titleCase(s.compound).toLowerCase()} is a
          guess from the lap times.
        </p>
      ))}
      {driver.timing_note && <p style={{ margin: "4px 0" }}>{driver.timing_note}</p>}
    </div>
  )
}
