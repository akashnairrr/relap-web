"use client"

import ExpandMoreRounded from "@mui/icons-material/ExpandMoreRounded"
import Accordion from "@mui/material/Accordion"
import AccordionDetails from "@mui/material/AccordionDetails"
import AccordionSummary from "@mui/material/AccordionSummary"
import Box from "@mui/material/Box"
import ButtonBase from "@mui/material/ButtonBase"
import Card from "@mui/material/Card"
import Chip from "@mui/material/Chip"
import Collapse from "@mui/material/Collapse"
import Stack from "@mui/material/Stack"
import Tab from "@mui/material/Tab"
import Tabs from "@mui/material/Tabs"
import ToggleButton from "@mui/material/ToggleButton"
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup"
import Typography from "@mui/material/Typography"
import { useMemo, useState } from "react"

import { GapChart } from "@/components/charts/GapChart"
import { PositionChart } from "@/components/charts/PositionChart"
import { Classification } from "@/components/results/Classification"
import { LapTable } from "@/components/results/LapTable"
import { tokens } from "@/theme/tokens"
import type { SimResult } from "@/types/relap"
import { buildStory, headToHead, type Moment } from "@/utils/story"

const TABS = ["Story", "Head to head", "Charts", "Final order", "Lap by lap"] as const

const LEVEL_COLOUR = { high: "gain", medium: "primary", low: "loss" } as const

/** One moment of the race on the feed's lap line. Tap to read why it happened. */
function MomentRow({ m, open, onToggle, last }: { m: Moment; open: boolean; onToggle: () => void; last: boolean }) {
  return (
    <Box component="li" sx={{ display: "grid", gridTemplateColumns: "52px 1fr", columnGap: 1.5 }}>
      <Box sx={{ position: "relative", display: "flex", justifyContent: "center" }}>
        {!last && (
          <Box
            aria-hidden="true"
            sx={{ position: "absolute", top: 34, bottom: -8, width: 2, bgcolor: tokens.line, borderRadius: 1 }}
          />
        )}
        <Box
          sx={{
            mt: 0.5,
            width: 48,
            height: 30,
            borderRadius: 999,
            display: "grid",
            placeItems: "center",
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontWeight: 800,
            fontSize: 15,
            bgcolor: m.key ? tokens.brand : tokens.raised,
            color: m.key ? tokens.brandInk : tokens.text,
            border: `1px solid ${m.key ? tokens.brand : tokens.line}`,
            zIndex: 1,
          }}
        >
          <span className="vh">Lap </span>L{m.lap}
        </Box>
      </Box>
      <ButtonBase
        aria-expanded={open}
        onClick={onToggle}
        sx={{
          display: "block",
          textAlign: "left",
          width: "100%",
          mb: 1,
          p: 1.5,
          borderRadius: 3,
          bgcolor: m.key ? "rgba(255,201,6,0.06)" : tokens.bg,
          border: `1px solid ${m.key ? "rgba(255,201,6,0.35)" : tokens.line}`,
          "&:hover": { borderColor: tokens.lineStrong },
          "&.Mui-focusVisible": { outline: `3px solid ${tokens.brand}` },
        }}
      >
        <Stack direction="row" sx={{ alignItems: "baseline", justifyContent: "space-between", gap: 1 }}>
          <Typography component="span" sx={{ fontWeight: 700 }}>
            {m.title}
          </Typography>
          <ExpandMoreRounded
            aria-hidden="true"
            sx={{ color: "text.secondary", transform: open ? "rotate(180deg)" : "none", transition: "transform 150ms" }}
          />
        </Stack>
        <Typography component="span" variant="body2" color="text.secondary" sx={{ display: "block" }}>
          {m.text}
        </Typography>
        <Collapse in={open}>
          <Typography component="span" variant="body2" sx={{ display: "block", mt: 1 }}>
            <Typography component="b" variant="body2" color="primary" sx={{ fontWeight: 700, mr: 0.75 }}>
              Why
            </Typography>
            {m.why}
          </Typography>
        </Collapse>
      </ButtonBase>
    </Box>
  )
}

/** The what-if race as a match centre: the story as a lap-by-lap feed, then numbers and telemetry in tabs. */
export function RaceCentre({
  result,
  totalLaps,
  pitLoss,
  scFactor,
}: {
  result: SimResult
  totalLaps: number
  pitLoss: number
  scFactor: number
}) {
  const [tab, setTab] = useState(0)
  const [keyOnly, setKeyOnly] = useState(false)
  const [open, setOpen] = useState<Set<number>>(new Set())
  const story = useMemo(() => buildStory(result, pitLoss, scFactor), [result, pitLoss, scFactor])
  const shown = keyOnly ? story.filter((m) => m.key) : story
  const vs = headToHead(result)

  return (
    <Card component="section" aria-labelledby="race-h" sx={{ p: { xs: 2, sm: 2.5 } }}>
      <Typography id="race-h" variant="h3" component="h2" sx={{ fontStyle: "italic", textTransform: "uppercase" }}>
        The race
      </Typography>

      <Tabs
        value={tab}
        onChange={(_, v: number) => setTab(v)}
        variant="scrollable"
        scrollButtons={false}
        aria-label="Race views"
        sx={{ mt: 1, mb: 2, mx: -1, borderBottom: `1px solid ${tokens.line}` }}
      >
        {TABS.map((t, i) => (
          <Tab key={t} label={t} id={`tab-${i}`} aria-controls={`panel-${i}`} />
        ))}
      </Tabs>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 0 && (
          <>
            <ToggleButtonGroup
              value={keyOnly}
              exclusive
              size="small"
              aria-label="Which moments"
              onChange={(_, v: boolean | null) => v !== null && setKeyOnly(v)}
              sx={{ mb: 2 }}
            >
              <ToggleButton value={false}>All moments</ToggleButton>
              <ToggleButton value={true}>Key moments</ToggleButton>
            </ToggleButtonGroup>
            {shown.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                No key moments yet. Change the plan and they show up here.
              </Typography>
            )}
            <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0 }}>
              {shown.map((m, i) => {
                const id = story.indexOf(m)
                return (
                  <MomentRow
                    key={`${m.lap}-${m.title}-${i}`}
                    m={m}
                    last={i === shown.length - 1}
                    open={open.has(id)}
                    onToggle={() =>
                      setOpen((s) => {
                        const n = new Set(s)
                        if (n.has(id)) n.delete(id)
                        else n.add(id)
                        return n
                      })
                    }
                  />
                )
              })}
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {result.summary}
            </Typography>
          </>
        )}

        {tab === 1 && (
          <Stack sx={{ gap: 2.5 }}>
            {vs.map((v) => {
              const m = Math.max(v.real, v.mine, 1)
              const better = v.better === "lower" ? v.mine < v.real : v.mine > v.real
              return (
                <div key={v.label}>
                  <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline", mb: 0.75 }}>
                    <Typography variant="stat" component="span" color="text.secondary">
                      {v.real}
                      <span className="vh"> real</span>
                    </Typography>
                    <Typography variant="kicker" component="span" color="text.secondary">
                      {v.label}
                    </Typography>
                    <Typography variant="stat" component="span" sx={{ color: better ? tokens.brand : tokens.text }}>
                      {v.mine}
                      <span className="vh"> yours</span>
                    </Typography>
                  </Stack>
                  <Stack direction="row" sx={{ gap: 0.75, height: 10 }} aria-hidden="true">
                    <Box sx={{ flex: 1, display: "flex", justifyContent: "flex-end" }}>
                      <Box
                        sx={{ width: `${(v.real / m) * 100}%`, minWidth: 4, bgcolor: tokens.real, borderRadius: 5 }}
                      />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Box
                        sx={{
                          width: `${(v.mine / m) * 100}%`,
                          minWidth: 4,
                          height: "100%",
                          bgcolor: tokens.brand,
                          borderRadius: 5,
                        }}
                      />
                    </Box>
                  </Stack>
                </div>
              )
            })}
            <Stack direction="row" sx={{ justifyContent: "space-between" }}>
              <Typography variant="caption" color="text.secondary">
                Real race
              </Typography>
              <Typography variant="caption" color="primary">
                Your call
              </Typography>
            </Stack>
          </Stack>
        )}

        {tab === 2 && (
          <>
            <Typography variant="h6" component="h3" sx={{ mb: 1 }}>
              Position by lap
            </Typography>
            <PositionChart result={result} totalLaps={totalLaps} />
            <Typography variant="h6" component="h3" sx={{ mt: 3, mb: 1 }}>
              Time against the real race
            </Typography>
            <GapChart result={result} totalLaps={totalLaps} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              The tables in Final order and Lap by lap hold the same numbers as text.
            </Typography>
          </>
        )}

        {tab === 3 && <Classification result={result} />}
        {tab === 4 && <LapTable result={result} />}
      </div>

      <Accordion disableGutters sx={{ mt: 2 }}>
        <AccordionSummary expandIcon={<ExpandMoreRounded />}>
          <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
            <Typography sx={{ fontWeight: 600 }}>How far to trust this</Typography>
            <Chip
              size="small"
              label={result.confidence.level}
              color={LEVEL_COLOUR[result.confidence.level as keyof typeof LEVEL_COLOUR] ?? "default"}
              variant="outlined"
            />
          </Stack>
        </AccordionSummary>
        <AccordionDetails>
          <Box component="ul" sx={{ m: 0, pl: 2.5, color: "text.secondary" }}>
            {result.confidence.notes.map((n, i) => (
              <Typography component="li" variant="body2" key={i}>
                {n}
              </Typography>
            ))}
          </Box>
        </AccordionDetails>
      </Accordion>
    </Card>
  )
}
