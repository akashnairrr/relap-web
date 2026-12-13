"use client"

import ButtonBase from "@mui/material/ButtonBase"
import Paper from "@mui/material/Paper"
import AppBar from "@mui/material/AppBar"
import InputBase from "@mui/material/InputBase"
import NativeSelect from "@mui/material/NativeSelect"
import Link from "next/link"
import { useState } from "react"

import { Wordmark } from "@/components/brand/Wordmark"
import { ErrorNotice } from "@/components/feedback/ErrorNotice"
import { LoadingNote } from "@/components/feedback/LoadingNote"
import { Block, RaceListSkeleton, RacePreviewSkeleton, ScrubberSkeleton } from "@/components/feedback/Skeletons"
import { RacePreview } from "@/components/home/RacePreview"
import { SavedWhatIfs } from "@/components/home/SavedWhatIfs"
import { SeasonScrubber } from "@/components/home/SeasonScrubber"
import { FORWARD, PageTransition } from "@/components/motion/PageTransition"
import { useRaces, useSeasons } from "@/hooks/useRelapQueries"
import { raceKey, useSavedStore } from "@/stores/savedStore"
import type { RaceSummary } from "@/types/relap"
import { shortDate } from "@/utils/format"
import { isReady, UNAVAILABLE } from "@/utils/raceStatus"

/** The arrow comes from the .select styles, so Material UI draws none. */
const NoIcon = () => null

/**
 * Home: slide through a season to preview a race and start a what-if in one tap, pick up a saved one, or use
 * the full list below. Choosing a race goes straight to its what-if page.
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
  // Seasons load first; once they fail, the races can't load either, so retrying means retrying the seasons.
  const failed = seasonsQuery.error ? seasonsQuery : racesQuery.error ? racesQuery : null
  const error = failed?.error ?? null
  const loading = !races && !error

  return (
    <>
      <AppBar component="header" position="sticky" elevation={0} className="appbar">
        <Link href="/" aria-label="ReLap home">
          <Wordmark />
        </Link>
        <span style={{ flex: 1 }} />
        {seasons ? (
          <label className="season-pick">
            <span className="vh">Season</span>
            <span className="select">
              <NativeSelect
                value={season ?? ""}
                input={<InputBase />}
                IconComponent={NoIcon}
                onChange={(e) => {
                  setPicked(Number(e.target.value))
                  setQuery("")
                }}
              >
                {options.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </NativeSelect>
            </span>
          </label>
        ) : (
          !seasonsQuery.error && (
            <span className="season-pick" aria-hidden="true">
              <Block width={92} height={40} />
            </span>
          )
        )}
      </AppBar>

      <PageTransition>
        <div className="home">
          <div className="stack home-main">
            <section className="hero">
              <h1 className="pitch">Change one call. See the race again.</h1>
              <p className="muted" style={{ margin: 0 }}>
                Slide through the season, then try a different pit call for the winner or anyone else.
              </p>
              {races
                ? races.length > 0 && <SeasonScrubber races={list} index={index} onChange={select} />
                : loading && <ScrubberSkeleton />}
            </section>

            {failed && <ErrorNotice error={error} onRetry={() => void failed.refetch()} retrying={failed.isFetching} />}
            {loading && (
              <>
                <RacePreviewSkeleton />
                <LoadingNote loading />
              </>
            )}
            {races && races.length === 0 && (
              <p className="muted">
                No races listed for this season yet. They appear once the data step has run for it.
              </p>
            )}
            {current && <RacePreview race={current} />}
          </div>

          <div className="stack home-side">
            <SavedWhatIfs />

            {loading && <RaceListSkeleton />}

            {races && races.length > 0 && (
              <Paper key={season} component="section" className="panel all-races reveal" aria-labelledby="all-h">
                <div className="listhead">
                  <h2 id="all-h" className="section-title" style={{ margin: 0 }}>
                    {`All ${season} races`}
                  </h2>
                  <span className="small muted" aria-live="polite">
                    {q ? `${shown.length} of ${list.length}` : `${ready} of ${list.length} ready`}
                  </span>
                </div>
                {list.length > 4 && (
                  <label className="field" style={{ marginBottom: 10 }}>
                    <span className="vh">Find a race</span>
                    <InputBase
                      type="search"
                      value={query}
                      placeholder="Find a race by name or place"
                      autoComplete="off"
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                )}
                {shown.length === 0 && <p className="muted">No race matches “{query}”.</p>}
                <div className="races-scroll">
                  <ul className="races">
                    {shown.map((r) => (
                      <RaceRow
                        key={`${r.season}-${r.round}`}
                        race={r}
                        saved={saved[raceKey(r.season, r.round)]?.length ?? 0}
                        current={r === current}
                        onPreview={() => select(list.indexOf(r))}
                      />
                    ))}
                  </ul>
                </div>
              </Paper>
            )}
          </div>

          {seasons?.note && <p className="note home-note">{seasons.note}</p>}
        </div>
      </PageTransition>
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
  const body = (
    <>
      <span className="rd" aria-hidden="true">
        {r.round}
      </span>
      <span className="nm">
        <span className="vh">Round {r.round}, </span>
        <b>
          {r.event_name}
          {saved > 0 && <span className="sv">{saved} saved</span>}
        </b>
        <span className="small muted">
          {[r.location, shortDate(r.race_date)].filter(Boolean).join(" · ")}
          {r.status !== "ready" && ` · ${UNAVAILABLE[r.status].label}`}
        </span>
      </span>
      <span className="cv" aria-hidden="true">
        ›
      </span>
    </>
  )
  return (
    <li>
      {isReady(r) ? (
        <Link
          href={`/race/${r.season}/${r.round}`}
          transitionTypes={FORWARD}
          className={`race-row ${current ? "on" : ""}`}
        >
          {body}
        </Link>
      ) : (
        <ButtonBase type="button" className={`race-row off ${current ? "on" : ""}`} onClick={onPreview}>
          {body}
        </ButtonBase>
      )}
    </li>
  )
}
