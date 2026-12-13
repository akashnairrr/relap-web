import type { Metadata } from "next"

import { findRace } from "@/lib/serverApi"
import { baseOpenGraph, baseTwitter, raceDescription, racePath, raceTitle } from "@/lib/site"
import { RaceWhatIfSection } from "@/sections/RaceWhatIfSection"

type Params = { params: Promise<{ season: string; round: string }> }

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
  return <RaceWhatIfSection key={`${season}-${round}`} season={Number(season)} round={Number(round)} />
}
