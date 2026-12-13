import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { findRace } from "@/lib/serverApi"
import { baseOpenGraph, baseTwitter, raceDescription, racePath, raceTitle } from "@/lib/site"
import { RaceWhatIfSection } from "@/sections/RaceWhatIfSection"

type Params = { params: Promise<{ season: string; round: string }> }

/** A season or round that isn't a whole number can't be a race: such an address goes to the not-found page. */
const asNumber = (value: string) => (/^\d{1,4}$/.test(value) ? Number(value) : null)

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { season, round } = await params
  const race = await findRace(Number(season), Number(round))
  const path = racePath(Number(season), Number(round))
  // Generic text when the backend is asleep or the race isn't listed; the page itself still loads it.
  const title = race ? raceTitle(race) : `${season} round ${round} what-if`
  const description = race ? raceDescription(race) : undefined
  return {
    title,
    ...(description && { description }),
    alternates: { canonical: path },
    openGraph: { ...baseOpenGraph, title, ...(description && { description }), url: path },
    twitter: { ...baseTwitter, title, ...(description && { description }) },
  }
}

export default async function RacePage({ params }: Params) {
  const { season, round } = await params
  const s = asNumber(season)
  const r = asNumber(round)
  if (s === null || r === null || r < 1) notFound()
  return <RaceWhatIfSection key={`${s}-${r}`} season={s} round={r} />
}
