"use client"

import ChevronRightRounded from "@mui/icons-material/ChevronRightRounded"
import SearchRounded from "@mui/icons-material/SearchRounded"
import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Card from "@mui/material/Card"
import Chip from "@mui/material/Chip"
import Container from "@mui/material/Container"
import InputAdornment from "@mui/material/InputAdornment"
import List from "@mui/material/List"
import ListItem from "@mui/material/ListItem"
import ListItemButton from "@mui/material/ListItemButton"
import Skeleton from "@mui/material/Skeleton"
import Stack from "@mui/material/Stack"
import Tab from "@mui/material/Tab"
import Tabs from "@mui/material/Tabs"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import Link from "next/link"
import { useState } from "react"

import { AppHeader } from "@/components/brand/AppHeader"
import { Wordmark } from "@/components/brand/Wordmark"
import { RacePreview } from "@/components/home/RacePreview"
import { SavedWhatIfs } from "@/components/home/SavedWhatIfs"
import { SeasonScrubber } from "@/components/home/SeasonScrubber"
import { SectionCard } from "@/components/ui/SectionCard"
import { useRaces, useSeasons } from "@/hooks/useRelapQueries"
import { raceKey, useSavedStore } from "@/stores/savedStore"
import { tokens } from "@/theme/tokens"
import type { RaceSummary } from "@/types/relap"
import { shortDate } from "@/utils/format"
import { isReady, UNAVAILABLE } from "@/utils/raceStatus"

/**
 * Home: pick a season, slide through it to preview a race and start a what-if in one tap, pick up a saved one, or
 * use the full list. Choosing a race goes straight to its what-if page.
 */
export function HomeSection() {
  const seasonsQuery = useSeasons()
  const seasons = seasonsQuery.data
  const [picked, setPicked] = useState<number | null>(null)
  const options = seasons?.seasons ?? []
  // Until someone picks a season, start on the newest one with a race ready.
  const season = picked ?? seasons?.default_season ?? options[0] ?? null
  const racesQuery = useRaces(season)
  const races = racesQuery.data?.races
  const [query, setQuery] = useState("")
  const [sel, setSel] = useState<{ season: number; index: number } | null>(null)
  const saved = useSavedStore((s) => s.byRace)

  const list = races ?? []
  // The scrubber starts on the latest race that's ready to play with.
  const latestReady = list.reduce((best, r, i) => (isReady(r) ? i : best), list.length - 1)
  const index = sel && sel.season === season ? Math.min(sel.index, list.length - 1) : latestReady
  const current = list[index]
  const select = (i: number) => season !== null && setSel({ season, index: i })

  const q = query.trim().toLowerCase()
  const shown = list.filter(
    (r) => !q || [r.event_name, r.location, r.country].some((x) => x?.toLowerCase().includes(q))
  )
  const ready = list.filter(isReady).length
  const error = seasonsQuery.error ?? racesQuery.error

  return (
    <>
      <AppHeader>
        <Link href="/" aria-label="ReLap home">
          <Wordmark />
        </Link>
      </AppHeader>

      <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 }, pb: 8 }}>
        <Box
          sx={{
            display: "grid",
            gap: { xs: 3, md: 4 },
            gridTemplateColumns: { md: "1.15fr 1fr" },
            alignItems: "end",
            mb: { xs: 3, md: 4 },
          }}
        >
          <div>
            <Typography variant="kicker" color="primary">
              Race strategy what-ifs
            </Typography>
            <Typography variant="h1" sx={{ mt: 1, mb: 1.5 }}>
              Change one call. See the race again.
            </Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 520 }}>
              Slide through a season, then try a different pit call for the winner or anyone else on the grid.
            </Typography>
          </div>

          <Card sx={{ p: { xs: 2, sm: 2.5 } }}>
            {options.length > 0 ? (
              <Tabs
                value={season ?? false}
                onChange={(_, v: number) => {
                  setPicked(v)
                  setQuery("")
                }}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
                aria-label="Season"
                sx={{ mb: 1, mx: -1 }}
              >
                {options.map((s) => (
                  <Tab key={s} value={s} label={s} aria-controls="season-panel" sx={{ minWidth: 64 }} />
                ))}
              </Tabs>
            ) : (
              <Skeleton height={44} />
            )}
            {races ? (
              <SeasonScrubber races={list} index={index} onChange={select} />
            ) : (
              <Skeleton variant="rounded" height={70} />
            )}
          </Card>
        </Box>

        <Box
          id="season-panel"
          role="tabpanel"
          aria-label={season ? `${season} season` : "Season"}
          sx={{
            display: "grid",
            gap: { xs: 2, md: 3 },
            gridTemplateColumns: { md: "1.35fr 1fr" },
            alignItems: "start",
          }}
        >
          <Stack sx={{ gap: 2 }}>
            {error && <Alert severity="error">Couldn&apos;t reach the simulator: {error.message}</Alert>}
            {!races && !error && (
              <Skeleton variant="rounded" height={420} sx={{ borderRadius: 6 }} aria-label="Loading races" />
            )}
            {races && races.length === 0 && (
              <Typography color="text.secondary">
                No races listed for this season yet. They appear once the data step has run for it.
              </Typography>
            )}
            {current && <RacePreview race={current} />}
          </Stack>

          <Stack sx={{ gap: 2 }}>
            <SavedWhatIfs />

            {races && races.length > 0 && (
              <SectionCard
                id="all-h"
                title={`All ${season} races`}
                action={
                  <Typography variant="body2" color="text.secondary" aria-live="polite">
                    {q ? `${shown.length} of ${list.length}` : `${ready} of ${list.length} ready`}
                  </Typography>
                }
              >
                {list.length > 4 && (
                  <TextField
                    type="search"
                    fullWidth
                    size="small"
                    value={query}
                    placeholder="Find a race by name or place"
                    autoComplete="off"
                    onChange={(e) => setQuery(e.target.value)}
                    slotProps={{
                      htmlInput: { "aria-label": "Find a race" },
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchRounded aria-hidden="true" />
                          </InputAdornment>
                        ),
                      },
                    }}
                    sx={{ mb: 1 }}
                  />
                )}
                {shown.length === 0 && <Typography color="text.secondary">No race matches “{query}”.</Typography>}
                <List disablePadding sx={{ mx: -1 }}>
                  {shown.map((r) => (
                    <RaceRow
                      key={`${r.season}-${r.round}`}
                      race={r}
                      saved={saved[raceKey(r.season, r.round)]?.length ?? 0}
                      current={r === current}
                      onPreview={() => select(list.indexOf(r))}
                    />
                  ))}
                </List>
              </SectionCard>
            )}

            {seasons?.note && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ borderLeft: `3px solid ${tokens.brand}`, pl: 1.5 }}
              >
                {seasons.note}
              </Typography>
            )}
          </Stack>
        </Box>
      </Container>
    </>
  )
}

/** A ready race opens its what-if page. One that can't be opened moves the preview to it, which says why. */
function RaceRow({
  race: r,
  saved,
  current,
  onPreview,
}: {
  race: RaceSummary
  saved: number
  current: boolean
  onPreview: () => void
}) {
  const ready = isReady(r)
  const body = (
    <>
      <Box
        aria-hidden="true"
        sx={{
          width: 44,
          height: 44,
          flex: "none",
          borderRadius: 2.5,
          display: "grid",
          placeItems: "center",
          fontFamily: "var(--font-display)",
          fontStyle: "italic",
          fontWeight: 800,
          fontSize: 20,
          bgcolor: current ? tokens.brand : tokens.raised,
          color: current ? tokens.brandInk : ready ? tokens.text : tokens.faint,
          border: `1px solid ${tokens.line}`,
        }}
      >
        {r.round}
      </Box>
      <Box sx={{ flex: 1 }}>
        <span className="vh">Round {r.round}, </span>
        <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
          <Typography
            component="span"
            sx={{ fontWeight: 600, color: ready ? "text.primary" : "text.secondary" }}
            noWrap
          >
            {r.event_name}
          </Typography>
          {saved > 0 && <Chip size="small" color="primary" variant="outlined" label={`${saved} saved`} />}
        </Stack>
        <Typography component="span" variant="body2" color="text.secondary">
          {[r.location, shortDate(r.race_date)].filter(Boolean).join(" · ")}
          {r.status !== "ready" && ` · ${UNAVAILABLE[r.status].label}`}
        </Typography>
      </Box>
      <ChevronRightRounded aria-hidden="true" sx={{ color: ready ? "text.secondary" : "transparent" }} />
    </>
  )
  const sx = { gap: 1.5, borderRadius: 3, py: 1, px: 1, ...(current ? { bgcolor: "action.selected" } : {}) }
  return (
    <ListItem disablePadding>
      {ready ? (
        <ListItemButton component={Link} href={`/race/${r.season}/${r.round}`} sx={sx}>
          {body}
        </ListItemButton>
      ) : (
        <ListItemButton onClick={onPreview} sx={sx}>
          {body}
        </ListItemButton>
      )}
    </ListItem>
  )
}
