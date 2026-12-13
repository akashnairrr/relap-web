"use client"

import BookmarkRounded from "@mui/icons-material/BookmarkRounded"
import Box from "@mui/material/Box"
import CardActionArea from "@mui/material/CardActionArea"
import Typography from "@mui/material/Typography"
import Link from "next/link"
import { useMemo } from "react"

import { PlaceChip } from "@/components/ui/PlaceChip"
import { SectionCard } from "@/components/ui/SectionCard"
import { useSavedStore } from "@/stores/savedStore"
import { useStrategyStore } from "@/stores/strategyStore"
import { tokens } from "@/theme/tokens"

/** The latest what-ifs saved in this browser, across every race: a swipeable row on phones, a list on wide screens. */
export function SavedWhatIfs() {
  const byRace = useSavedStore((s) => s.byRace)
  const setStrategy = useStrategyStore((s) => s.set)
  const recent = useMemo(
    () =>
      Object.entries(byRace)
        .flatMap(([race, list]) => list.map((item) => ({ race, item })))
        .sort((a, b) => b.item.savedAt.localeCompare(a.item.savedAt))
        .slice(0, 6),
    [byRace]
  )
  if (recent.length === 0) return null

  return (
    <SectionCard id="saved-h" title="Pick up where you left off">
      <Box
        component="ul"
        className="rail"
        sx={{
          listStyle: "none",
          m: 0,
          p: 0,
          display: "grid",
          gap: 1,
          gridAutoFlow: { xs: "column", md: "row" },
          gridAutoColumns: { xs: "minmax(220px, 72%)", md: "auto" },
          overflowX: { xs: "auto", md: "visible" },
          scrollSnapType: "x mandatory",
        }}
      >
        {recent.map(({ race, item }) => {
          const [season, round] = race.split("-")
          const g = item.realPosition - item.simPosition
          return (
            <Box component="li" key={`${race}-${item.id}`} sx={{ scrollSnapAlign: "start" }}>
              <CardActionArea
                component={Link}
                href={`/race/${season}/${round}`}
                onClick={() => setStrategy(race, item.driver, item.stints)}
                sx={{
                  p: 1.5,
                  borderRadius: 3,
                  border: `1px solid ${tokens.line}`,
                  bgcolor: tokens.bg,
                  display: "flex",
                  gap: 1.5,
                  alignItems: "center",
                  "&:hover": { borderColor: tokens.brand },
                }}
              >
                <BookmarkRounded color="primary" aria-hidden="true" />
                <Box sx={{ flex: 1 }}>
                  <Typography component="span" sx={{ display: "block", fontWeight: 600 }} noWrap>
                    {item.raceName ?? `${season} round ${round}`}
                  </Typography>
                  <Typography component="span" variant="body2" color="text.secondary">
                    {item.driverName} · P{item.realPosition} to P{item.simPosition}
                  </Typography>
                </Box>
                <PlaceChip gained={g} />
              </CardActionArea>
            </Box>
          )
        })}
      </Box>
    </SectionCard>
  )
}
