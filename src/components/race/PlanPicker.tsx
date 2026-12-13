import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded"
import Box from "@mui/material/Box"
import CardActionArea from "@mui/material/CardActionArea"
import Skeleton from "@mui/material/Skeleton"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"

import { PlaceChip } from "@/components/ui/PlaceChip"
import { tokens } from "@/theme/tokens"
import type { SimResult } from "@/types/relap"
import type { Plan } from "@/utils/plans"
import { sameStrategy } from "@/utils/strategy"

import { StintBar } from "./StintBar"

type Preview = { data?: SimResult; error: Error | null; isPending: boolean }

/** Named plans with their effect shown before you pick one: a swipeable row on phones, a grid on wide screens. */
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
    <Box
      role="group"
      aria-label="Plans"
      className="rail"
      sx={{
        display: "grid",
        gap: 1,
        gridAutoFlow: { xs: "column", sm: "row" },
        gridAutoColumns: { xs: "minmax(210px, 70%)", sm: "auto" },
        gridTemplateColumns: { sm: "1fr 1fr" },
        overflowX: { xs: "auto", sm: "visible" },
        scrollSnapType: "x mandatory",
        mx: { xs: -2, sm: 0 },
        px: { xs: 2, sm: 0 },
        pb: { xs: 0.5, sm: 0 },
      }}
    >
      {plans.map((p, i) => {
        const pv = previews[i]
        const r = pv?.data
        const g = r ? r.final.real_position - r.final.sim_position : 0
        const on = sameStrategy(current, p.stints)
        return (
          <CardActionArea
            key={p.id}
            aria-pressed={on}
            onClick={() => onPick(p)}
            sx={{
              scrollSnapAlign: "start",
              p: 1.5,
              borderRadius: 3,
              border: `1.5px solid ${on ? tokens.brand : tokens.line}`,
              bgcolor: on ? "rgba(255,201,6,0.07)" : tokens.bg,
              display: "flex",
              flexDirection: "column",
              alignItems: "stretch",
              gap: 1,
              transition: "border-color 150ms, background-color 150ms",
              "&:hover": { borderColor: on ? tokens.brand : tokens.lineStrong },
            }}
          >
            <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}>
              <Stack direction="row" sx={{ alignItems: "center", gap: 0.75 }}>
                {on && <CheckCircleRounded color="primary" sx={{ fontSize: 18 }} aria-hidden="true" />}
                <Typography component="span" sx={{ fontWeight: 600 }}>
                  {p.name}
                </Typography>
              </Stack>
              {r ? (
                <PlaceChip gained={g} />
              ) : pv?.error ? (
                <PlaceChip gained={0} label="Not allowed" />
              ) : (
                <Skeleton width={70} height={26} />
              )}
            </Stack>
            <Typography component="span" variant="body2" color="text.secondary">
              {p.detail}
              {r ? ` · finish P${r.final.sim_position}` : ""}
            </Typography>
            <StintBar stints={p.stints} totalLaps={totalLaps} label={p.name} height={16} />
          </CardActionArea>
        )
      })}
    </Box>
  )
}
