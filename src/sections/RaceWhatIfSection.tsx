"use client"

import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded"
import BookmarkAddOutlined from "@mui/icons-material/BookmarkAddOutlined"
import BookmarkAddedRounded from "@mui/icons-material/BookmarkAddedRounded"
import CancelRounded from "@mui/icons-material/CancelRounded"
import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import Chip from "@mui/material/Chip"
import Container from "@mui/material/Container"
import IconButton from "@mui/material/IconButton"
import Skeleton from "@mui/material/Skeleton"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import Link from "next/link"
import { useMemo, useState } from "react"

import { AppHeader } from "@/components/brand/AppHeader"
import { DriverNotes } from "@/components/race/DriverNotes"
import { DriverSelect } from "@/components/race/DriverSelect"
import { PlanPicker } from "@/components/race/PlanPicker"
import { RaceCentre } from "@/components/race/RaceCentre"
import { ScoreBoard } from "@/components/race/ScoreBoard"
import { StintTimeline } from "@/components/race/StintTimeline"
import { SectionCard } from "@/components/ui/SectionCard"
import { useDebounced } from "@/hooks/useDebounced"
import { useRace, useSimulation, useSimulations } from "@/hooks/useRelapQueries"
import { raceKey, useSavedStore } from "@/stores/savedStore"
import { useStrategyStore } from "@/stores/strategyStore"
import type { StintIn } from "@/types/relap"
import { makePlans } from "@/utils/plans"
import { sameStrategy, toStintIn } from "@/utils/strategy"

function BackButton() {
  return (
    <IconButton component={Link} href="/" aria-label="Back to races" edge="start">
      <ArrowBackRounded />
    </IconButton>
  )
}

/**
 * The what-if page: everything for one race on one page. The scoreline on top, then driver and plan, the timeline
 * to fine-tune, and the race as a feed. The result re-runs by itself as the strategy changes.
 */
export function RaceWhatIfSection({ season, round }: { season: number; round: number }) {
  const raceQuery = useRace(season, round)
  const race = raceQuery.data
  const store = useStrategyStore()
  const [history, setHistory] = useState<StintIn[][]>([])
  const key = raceKey(season, round)

  // Until someone changes something, show the winner (or the first driver who ran a real distance) as it happened.
  const fallback = useMemo(
    () =>
      race &&
      (race.drivers.find((x) => x.official_position === 1 && x.can_change) ??
        race.drivers.find((x) => x.laps > 10) ??
        race.drivers.find((x) => x.can_change)),
    [race]
  )
  const active = store.race === key && race?.drivers.some((x) => x.code === store.driver && x.can_change)
  const driver = active ? store.driver : (fallback?.code ?? "")
  const d = useMemo(() => race?.drivers.find((x) => x.code === driver), [race, driver])
  const fallbackStints = useMemo(() => (fallback ? fallback.real_stints.map(toStintIn) : []), [fallback])
  const stints = active ? store.stints : fallbackStints
  const setStints = (next: StintIn[]) => store.set(key, driver, next)

  const choose = (code: string) => {
    const next = race?.drivers.find((x) => x.code === code)
    if (!next?.can_change) return
    store.set(key, next.code, next.real_stints.map(toStintIn))
    setHistory([])
  }

  const ready = d !== undefined
  const settled = useDebounced(stints, 200)
  const sim = useSimulation(season, round, ready ? driver : "", settled)
  const result = sim.data && sim.data.driver === driver ? sim.data : undefined

  const plans = useMemo(() => (d && race ? makePlans(d.real_stints, d.laps, race.compounds) : []), [d, race])
  const previews = useSimulations(
    season,
    round,
    ready ? driver : "",
    plans.map((p) => p.stints)
  )

  const savedList = useSavedStore((s) => s.byRace[key])
  const save = useSavedStore((s) => s.save)
  const removeSaved = useSavedStore((s) => s.remove)
  const isSaved = (savedList ?? []).some((x) => x.driver === driver && sameStrategy(x.stints, stints))

  const begin = () => setHistory((h) => [...h.slice(-29), stints])
  const apply = (next: StintIn[]) => {
    begin()
    setStints(next)
  }

  if (!race) {
    return (
      <>
        <AppHeader>
          <BackButton />
          <Typography sx={{ fontWeight: 600 }}>Races</Typography>
        </AppHeader>
        <Container maxWidth="lg" sx={{ py: 3 }}>
          {raceQuery.error ? (
            <Alert severity="error">{raceQuery.error.message}</Alert>
          ) : (
            <Stack sx={{ gap: 2 }} aria-label="Loading race">
              <Skeleton variant="rounded" height={180} sx={{ borderRadius: 6 }} />
              <Skeleton variant="rounded" height={320} sx={{ borderRadius: 6 }} />
            </Stack>
          )}
        </Container>
      </>
    )
  }

  const title = `${race.season} ${race.event_name}`
  const changed = d ? !sameStrategy(stints, d.real_stints) : false
  const updating = sim.isFetching || stints !== settled

  return (
    <>
      <AppHeader>
        <BackButton />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography component="h1" sx={{ fontWeight: 700, fontSize: 16, lineHeight: 1.2 }} noWrap>
            {title}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap component="div">
            {d?.name ?? "…"} · {race.total_laps} laps
          </Typography>
        </Box>
        <Button
          variant={isSaved ? "text" : "outlined"}
          color={isSaved ? "primary" : "inherit"}
          size="small"
          startIcon={isSaved ? <BookmarkAddedRounded /> : <BookmarkAddOutlined />}
          disabled={!result || isSaved}
          onClick={() =>
            result &&
            d &&
            save(key, {
              driver: d.code,
              driverName: d.name,
              stints,
              simPosition: result.final.sim_position,
              realPosition: result.final.real_position,
              raceName: title,
            })
          }
          sx={{ flex: "none" }}
        >
          {isSaved ? "Saved" : "Save"}
        </Button>
      </AppHeader>

      <Container maxWidth="lg" sx={{ pt: { xs: 2, md: 3 }, pb: 8 }}>
        <Box
          sx={{
            display: "grid",
            gap: { xs: 2, md: 3 },
            gridTemplateColumns: { md: "minmax(0, 1fr) minmax(0, 1.05fr)" },
            alignItems: "start",
          }}
        >
          <Stack sx={{ gap: 2 }}>
            <ScoreBoard driver={d} result={result} error={sim.error} updating={updating} />

            <SectionCard id="plan-h" title="Driver and plan">
              <DriverSelect drivers={race.drivers} value={driver} totalLaps={race.total_laps} onChange={choose} />
              {d && <DriverNotes driver={d} />}
              <Typography variant="h5" component="h3" sx={{ mt: 2.5 }}>
                Pick a plan
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                Each plan shows what it would change before you pick it.
              </Typography>
              {d && (
                <PlanPicker
                  plans={plans}
                  previews={previews}
                  current={stints}
                  totalLaps={race.total_laps}
                  onPick={(p) => apply(p.stints)}
                />
              )}
              {savedList && savedList.length > 0 && (
                <>
                  <Typography variant="kicker" component="h3" color="text.secondary" sx={{ mt: 2.5, mb: 1 }}>
                    Saved for this race
                  </Typography>
                  <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
                    {savedList.map((s) => (
                      <Chip
                        key={s.id}
                        variant="outlined"
                        label={`${s.driverName.split(" ").at(-1)} · P${s.simPosition} (real P${s.realPosition})`}
                        onClick={() => {
                          store.set(key, s.driver, s.stints)
                          setHistory([])
                        }}
                        onDelete={() => removeSaved(key, s.id)}
                        deleteIcon={<CancelRounded aria-label={`Remove saved what-if for ${s.driverName}`} />}
                      />
                    ))}
                  </Stack>
                </>
              )}
            </SectionCard>

            <SectionCard id="tune-h" title="Fine-tune">
              {d && (
                <StintTimeline
                  stints={stints}
                  realStints={d.real_stints}
                  totalLaps={race.total_laps}
                  compounds={race.compounds}
                  compoundsRun={d.compounds_run}
                  estimatedCompounds={race.estimated_compounds}
                  onBegin={begin}
                  onChange={setStints}
                  canUndo={history.length > 0}
                  onUndo={() => {
                    const prev = history.at(-1)
                    if (!prev) return
                    setHistory((h) => h.slice(0, -1))
                    setStints(prev)
                  }}
                  changed={changed}
                  onReset={() => apply(d.real_stints.map(toStintIn))}
                />
              )}
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                A stop here costs about {race.model.pit_loss.toFixed(0)} s, or{" "}
                {Math.round(race.model.sc_pit_factor * 100)}% of that under a safety car. Passing needs about{" "}
                {race.model.overtake_threshold.toFixed(1)} s a lap of extra pace.
              </Typography>
            </SectionCard>
          </Stack>

          <Box sx={{ position: { md: "sticky" }, top: { md: 80 } }}>
            {result ? (
              <RaceCentre
                result={result}
                totalLaps={race.total_laps}
                pitLoss={race.model.pit_loss}
                scFactor={race.model.sc_pit_factor}
              />
            ) : (
              <SectionCard id="race-h" title="The race">
                <Typography color="text.secondary">
                  {sim.error ? "Change the strategy to see the race." : "Loading the race…"}
                </Typography>
              </SectionCard>
            )}
          </Box>
        </Box>
      </Container>
    </>
  )
}
