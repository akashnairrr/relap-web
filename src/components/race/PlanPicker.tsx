import ButtonBase from "@mui/material/ButtonBase"
import type { SimResult } from "@/types/relap"
import { placeChange } from "@/utils/format"
import type { Plan } from "@/utils/plans"
import { sameStrategy } from "@/utils/strategy"

import { StintBar } from "./StintBar"

type Preview = { data?: SimResult; error: Error | null; isPending: boolean }

/** Named plans with their effect shown before you pick one. */
export function PlanPicker({
  plans,
  previews,
  current,
  totalLaps,
  onPick,
}: {
  plans: Plan[]
  previews: Preview[]
  current: Plan["stints"]
  totalLaps: number
  onPick: (plan: Plan) => void
}) {
  return (
    <div className="plans" role="group" aria-label="Plans">
      {plans.map((p, i) => {
        const pv = previews[i]
        const r = pv?.data
        const g = r ? r.final.real_position - r.final.sim_position : 0
        return (
          <ButtonBase
            key={p.id}
            type="button"
            className="plan"
            aria-pressed={sameStrategy(current, p.stints)}
            onClick={() => onPick(p)}
          >
            <span className="h">
              <span>{p.name}</span>
              {r ? (
                <span className={`chip ${g > 0 ? "up" : g < 0 ? "down" : ""}`}>{placeChange(g)}</span>
              ) : pv?.error ? (
                <span className="chip">Not allowed</span>
              ) : (
                <span className="chip muted">…</span>
              )}
            </span>
            <span className="d">
              {p.detail}
              {r ? ` · finish P${r.final.sim_position}` : ""}
            </span>
            <StintBar stints={p.stints} totalLaps={totalLaps} label={p.name} />
          </ButtonBase>
        )
      })}
    </div>
  )
}
