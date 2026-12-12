import { RaceWhatIfSection } from "@/sections/RaceWhatIfSection"

export default async function RacePage({ params }: { params: Promise<{ season: string; round: string }> }) {
  const { season, round } = await params
  return <RaceWhatIfSection key={`${season}-${round}`} season={Number(season)} round={Number(round)} />
}
