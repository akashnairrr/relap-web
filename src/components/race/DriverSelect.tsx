import type { Driver } from "@/types/relap"
import { teamColour } from "@/utils/teams"

/** The phone's own picker, labelled, with the team colour beside the name. */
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
  const current = drivers.find((d) => d.code === value)
  const sorted = [...drivers].sort((a, b) => (a.official_position ?? 99) - (b.official_position ?? 99))
  return (
    <label className="field">
      <span>Driver</span>
      <span className="select with-dot">
        <span className="team-dot" aria-hidden="true" style={{ background: teamColour(current?.team ?? "") }} />
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {sorted.map((d) => (
            <option key={d.code} value={d.code}>
              {d.name} · {d.team} ·{" "}
              {d.laps < totalLaps - 3 || !d.official_position ? d.status : `finished P${d.official_position}`}
            </option>
          ))}
        </select>
      </span>
    </label>
  )
}
