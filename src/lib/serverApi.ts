import type { RaceList, RaceSummary, Seasons } from "@/types/relap"
import { env } from "~/env"

// Server-side reads for metadata and the sitemap. They're cached for a day and give up quickly, so a slow
// or sleeping backend never holds up a page: the caller falls back to generic text.
const apiOrigin = env.API_URL.replace(/\/+$/, "").replace(/\/api$/, "")
const DAY = 60 * 60 * 24

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${apiOrigin}${path}`, {
      next: { revalidate: DAY },
      signal: AbortSignal.timeout(8000),
    })
    return res.ok ? ((await res.json()) as T) : null
  } catch {
    return null
  }
}

export async function seasonRaces(season: number): Promise<RaceSummary[]> {
  return (await getJson<RaceList>(`/api/races?season=${season}`))?.races ?? []
}

export async function allRaces(): Promise<RaceSummary[]> {
  const seasons = (await getJson<Seasons>("/api/seasons"))?.seasons ?? []
  return (await Promise.all(seasons.map(seasonRaces))).flat()
}

export async function findRace(season: number, round: number): Promise<RaceSummary | null> {
  if (!Number.isInteger(season) || !Number.isInteger(round)) return null
  return (await seasonRaces(season)).find((r) => r.round === round) ?? null
}
