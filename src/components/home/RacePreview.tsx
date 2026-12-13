"use client"

import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import Card from "@mui/material/Card"
import CardActionArea from "@mui/material/CardActionArea"
import Skeleton from "@mui/material/Skeleton"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import Link from "next/link"
import { useMemo } from "react"

import { StintBar } from "@/components/race/StintBar"
import { PlaceChip } from "@/components/ui/PlaceChip"
import { TeamDot } from "@/components/ui/TeamDot"
import { useDebounced } from "@/hooks/useDebounced"
import { useRace, useSimulations } from "@/hooks/useRelapQueries"
import { raceKey } from "@/stores/savedStore"
import { useStrategyStore } from "@/stores/strategyStore"
import { tokens } from "@/theme/tokens"
import type { RaceSummary, StintIn } from "@/types/relap"
import { placeChange, shortDate } from "@/utils/format"
import { makePlans } from "@/utils/plans"
import { interruptions, interruptionText } from "@/utils/raceFacts"
import { isReady, whyUnavailable } from "@/utils/raceStatus"
import { teamColour } from "@/utils/teams"

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: "rgba(11,13,18,0.55)", border: `1px solid ${tokens.line}` }}>
      <Typography component="dt" variant="kicker" color="text.secondary" sx={{ fontSize: "0.68rem" }}>
        {label}
      </Typography>
      <Box component="dd" sx={{ m: 0, mt: 0.5, fontWeight: 600, display: "flex", alignItems: "center", gap: 1 }}>
        {children}
      </Box>
    </Box>
  )
}

/**
 * The race the scrubber is on, as a featured card: who won, how they ran it, and a few one-tap what-ifs with their
 * result already worked out. Data loads once the scrubber settles, so sliding doesn't fire a request per race.
 */
export function RacePreview({ race }: { race: RaceSummary }) {
  const settled = useDebounced(race, 250)
  const still = settled.season === race.season && settled.round === race.round
  const detailQuery = useRace(settled.season, settled.round, isReady(settled))
  const detail = still ? detailQuery.data : undefined
  const setStrategy = useStrategyStore((s) => s.set)

  const winner = useMemo(() => detail?.drivers.find((d) => d.official_position === 1) ?? detail?.drivers[0], [detail])
  const plans = useMemo(
    () => (winner && detail ? makePlans(winner.real_stints, winner.laps, detail.compounds) : []),
    [winner, detail]
  )
  const sims = useSimulations(
    settled.season,
    settled.round,
    winner && still ? winner.code : "",
    plans.map((p) => p.stints)
  )
  const real = sims[0]?.data
  const tries = plans.slice(1, 4)
  const href = `/race/${race.season}/${race.round}`
  const key = raceKey(race.season, race.round)
  const start = (stints: StintIn[]) => winner && setStrategy(key, winner.code, stints)
  const firstName = winner?.name.split(" ")[0] ?? "the winner"
  const glow = winner ? teamColour(winner.team) : tokens.lineStrong

  return (
    <Card
      component="section"
      aria-labelledby="pv-h"
      sx={{
        position: "relative",
        overflow: "hidden",
        p: { xs: 2, sm: 3 },
        background: `radial-gradient(120% 80% at 100% 0%, ${glow}33 0%, transparent 60%), linear-gradient(180deg, ${tokens.raised}, ${tokens.paper})`,
        transition: "background 400ms ease",
      }}
    >
      <Typography
        aria-hidden="true"
        sx={{
          position: "absolute",
          right: { xs: -8, sm: 8 },
          top: { xs: -14, sm: -10 },
          fontFamily: "var(--font-display)",
          fontStyle: "italic",
          fontWeight: 800,
          fontSize: { xs: 120, sm: 160 },
          lineHeight: 1,
          color: "rgba(255,255,255,0.04)",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        R{race.round}
      </Typography>

      <Typography variant="kicker" color="primary">
        {[`Round ${race.round}`, race.location, shortDate(race.race_date)].filter(Boolean).join(" · ")}
      </Typography>
      <Typography id="pv-h" variant="h2" component="h2" sx={{ mt: 0.5, mb: 2, pr: 6 }}>
        {race.event_name}
      </Typography>

      {!isReady(race) ? (
        <Typography color="text.secondary">
          {whyUnavailable(race)} There&apos;s nothing to change until it&apos;s ready.
        </Typography>
      ) : (
        <Stack sx={{ gap: 2.5 }}>
          <Box
            component="dl"
            sx={{ m: 0, display: "grid", gap: 1, gridTemplateColumns: { xs: "1fr 1fr", sm: "1.6fr 1fr 1fr 1fr" } }}
          >
            <Fact label="Winner">
              {winner ? (
                <>
                  <TeamDot team={winner.team} />
                  <span>{winner.name}</span>
                </>
              ) : (
                <Skeleton width={90} />
              )}
            </Fact>
            <Fact label="Laps">{detail?.total_laps ?? <Skeleton width={30} />}</Fact>
            <Fact label="Winner's stops">{winner ? winner.real_stints.length - 1 : <Skeleton width={20} />}</Fact>
            <Fact label="Safety cars">{real ? interruptionText(interruptions(real)) : <Skeleton width={60} />}</Fact>
          </Box>

          <div>
            <Typography variant="caption" color="text.secondary">
              {winner ? `${winner.name}'s tyres` : "Tyres"}
            </Typography>
            {winner && detail ? (
              <StintBar stints={winner.real_stints} totalLaps={detail.total_laps} label={`${winner.name}'s tyres`} />
            ) : (
              <Skeleton variant="rounded" height={22} />
            )}
          </div>

          {tries.length > 0 && (
            <div>
              <Typography variant="h5" component="h3" sx={{ mb: 1 }}>
                What if {firstName} had…
              </Typography>
              <Box
                component="ul"
                sx={{
                  listStyle: "none",
                  m: 0,
                  p: 0,
                  display: "grid",
                  gap: 1,
                  gridTemplateColumns: { sm: "1fr 1fr 1fr" },
                }}
              >
                {tries.map((p, i) => {
                  const r = sims[i + 1]?.data
                  const g = r ? r.final.real_position - r.final.sim_position : 0
                  return (
                    <li key={p.id}>
                      <CardActionArea
                        component={Link}
                        href={href}
                        onClick={() => start(p.stints)}
                        sx={{
                          height: "100%",
                          p: 1.5,
                          borderRadius: 3,
                          border: `1px solid ${tokens.line}`,
                          bgcolor: "rgba(11,13,18,0.55)",
                          display: "flex",
                          flexDirection: { xs: "row", sm: "column" },
                          alignItems: { xs: "center", sm: "flex-start" },
                          justifyContent: "space-between",
                          gap: 1,
                          "&:hover": { borderColor: tokens.brand },
                        }}
                      >
                        <span>
                          <Typography component="span" sx={{ display: "block", fontWeight: 600 }}>
                            {p.name}
                          </Typography>
                          <Typography component="span" variant="body2" color="text.secondary">
                            {p.detail}
                          </Typography>
                        </span>
                        {r ? (
                          <PlaceChip gained={g} label={`P${r.final.sim_position} · ${placeChange(g)}`} />
                        ) : sims[i + 1]?.error ? (
                          <PlaceChip gained={0} label="Not allowed" />
                        ) : (
                          <Skeleton width={90} height={26} />
                        )}
                      </CardActionArea>
                    </li>
                  )
                })}
              </Box>
            </div>
          )}

          <Button
            component={Link}
            href={href}
            variant="contained"
            size="large"
            endIcon={<ArrowForwardRounded />}
            sx={{ alignSelf: { sm: "flex-start" } }}
          >
            Open the race and try your own
          </Button>
        </Stack>
      )}
    </Card>
  )
}
