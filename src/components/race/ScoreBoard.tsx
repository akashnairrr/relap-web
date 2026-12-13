"use client"

import EastRounded from "@mui/icons-material/EastRounded"
import Box from "@mui/material/Box"
import Card from "@mui/material/Card"
import Container from "@mui/material/Container"
import LinearProgress from "@mui/material/LinearProgress"
import Slide from "@mui/material/Slide"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { useEffect, useRef, useState } from "react"

import { PlaceChip } from "@/components/ui/PlaceChip"
import { TeamDot } from "@/components/ui/TeamDot"
import { tokens } from "@/theme/tokens"
import type { Driver, SimResult } from "@/types/relap"
import { signedSeconds } from "@/utils/format"
import { resultSentence } from "@/utils/story"
import { teamColour } from "@/utils/teams"

type Props = {
  driver?: Driver
  result?: SimResult
  error?: Error | null
  updating: boolean
}

function Pos({ label, value, accent }: { label: string; value?: number; accent?: boolean }) {
  return (
    <div>
      <Typography variant="kicker" color={accent ? "primary" : "text.secondary"} component="div">
        {label}
      </Typography>
      <Typography variant="display" component="div" sx={{ color: accent ? tokens.brand : tokens.text }}>
        {value ? `P${value}` : "–"}
      </Typography>
    </div>
  )
}

/**
 * The scoreline: real finish against yours, in big type, with what changed in one sentence. When it scrolls out of
 * view a slim copy pins under the top bar, so the result stays in sight while you drag a stop further down.
 */
export function ScoreBoard({ driver, result, error, updating }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [pinned, setPinned] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([e]) => setPinned(!!e && !e.isIntersecting && e.boundingClientRect.top < 0), {
      rootMargin: "-64px 0px 0px 0px",
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const f = result?.final
  const gained = f ? f.real_position - f.sim_position : 0
  const glow = driver ? teamColour(driver.team) : tokens.lineStrong

  return (
    <>
      <Card
        ref={ref}
        component="section"
        aria-label="Result"
        sx={{
          position: "relative",
          overflow: "hidden",
          p: { xs: 2, sm: 2.5 },
          background: `radial-gradient(110% 90% at 0% 0%, ${glow}30 0%, transparent 55%), linear-gradient(180deg, ${tokens.raised}, ${tokens.paper})`,
        }}
      >
        <Stack direction="row" sx={{ alignItems: "center", gap: 1, mb: 1 }}>
          {driver && <TeamDot team={driver.team} />}
          <Typography sx={{ fontWeight: 600 }}>{driver?.name ?? "…"}</Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {driver?.team}
          </Typography>
        </Stack>
        <Stack direction="row" sx={{ alignItems: "flex-end", gap: { xs: 1.5, sm: 2.5 }, flexWrap: "wrap" }}>
          <Pos label="Real" value={f?.real_position} />
          <EastRounded aria-hidden="true" sx={{ mb: 2, color: tokens.faint, fontSize: 32 }} />
          <Pos label="Your finish" value={f?.sim_position} accent />
          <Stack sx={{ ml: "auto", alignItems: "flex-end", gap: 0.75, mb: 1 }}>
            {f && <PlaceChip gained={gained} size="medium" />}
            {f && (
              <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: "tabular-nums" }}>
                {signedSeconds(f.time_delta)} on the real race
              </Typography>
            )}
          </Stack>
        </Stack>
        <Typography variant="body2" aria-live="polite" sx={{ mt: 1.5, color: error ? "error.main" : "text.primary" }}>
          {error ? error.message : result ? resultSentence(result) : "Working it out…"}
          {updating && result && !error ? (
            <Typography component="span" variant="body2" color="text.secondary">
              {" "}
              Updating…
            </Typography>
          ) : null}
        </Typography>
        <Box sx={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 3 }}>
          {updating && <LinearProgress aria-hidden="true" sx={{ height: 3, borderRadius: 0 }} />}
        </Box>
      </Card>

      <Slide in={pinned && !!f} direction="down" mountOnEnter unmountOnExit>
        <Box
          aria-hidden="true"
          sx={{
            position: "fixed",
            top: { xs: 60, sm: 64 },
            left: 0,
            right: 0,
            zIndex: (t) => t.zIndex.appBar - 1,
            bgcolor: "rgba(19,23,30,0.92)",
            backdropFilter: "blur(12px)",
            borderBottom: `1px solid ${tokens.line}`,
          }}
        >
          <Container maxWidth="lg">
            <Stack direction="row" sx={{ alignItems: "center", gap: 1.5, py: 1 }}>
              {driver && <TeamDot team={driver.team} />}
              <Typography sx={{ fontWeight: 600 }} noWrap>
                {driver?.code}
              </Typography>
              <Typography variant="stat" component="span" color="text.secondary">
                P{f?.real_position}
              </Typography>
              <EastRounded sx={{ color: tokens.faint, fontSize: 18 }} />
              <Typography variant="stat" component="span" color="primary">
                P{f?.sim_position}
              </Typography>
              <Box sx={{ flex: 1 }} />
              <PlaceChip gained={gained} />
            </Stack>
          </Container>
          {updating && <LinearProgress sx={{ height: 2, borderRadius: 0 }} />}
        </Box>
      </Slide>
    </>
  )
}
