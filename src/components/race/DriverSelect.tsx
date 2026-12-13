import InputBase from "@mui/material/InputBase"
import NativeSelect from "@mui/material/NativeSelect"
import type { Driver } from "@/types/relap"
import { teamColour } from "@/utils/teams"

/** The arrow comes from the .select styles, so Material UI draws none. */
const NoIcon = () => null

/** The phone's own picker, labelled, with the team colour beside the name.
 * Drivers with no laps (usually they didn't start) are listed greyed out with the reason, since there's nothing to change. */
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
  const sorted = [...drivers].sort(
    (a, b) => Number(b.can_change) - Number(a.can_change) || (a.official_position ?? 99) - (b.official_position ?? 99)
  )
  return (
    <label className="field">
      <span>Driver</span>
      <span className="select with-dot">
        <span className="team-dot" aria-hidden="true" style={{ background: teamColour(current?.team ?? "") }} />
        <NativeSelect
          value={value}
          input={<InputBase />}
          IconComponent={NoIcon}
          onChange={(e) => onChange(e.target.value)}
        >
          {sorted.map((d) => (
            <option key={d.code} value={d.code} disabled={!d.can_change}>
              {d.name} · {d.team} ·{" "}
              {!d.can_change
                ? `${d.status}, no laps to change`
                : d.laps < totalLaps - 3 || !d.official_position
                  ? d.status
                  : `finished P${d.official_position}`}
            </option>
          ))}
        </NativeSelect>
      </span>
    </label>
  )
}
