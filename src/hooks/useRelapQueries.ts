"use client"

import { keepPreviousData, useQueries, useQuery } from "@tanstack/react-query"

import { useApiClient } from "@/contexts/ApiClientProvider"
import { unwrap } from "@/lib/apiClient"
import type { StintIn } from "@/types/relap"

export function useSeasons() {
  const api = useApiClient()
  return useQuery({
    queryKey: ["seasons"],
    queryFn: async () => unwrap(await api.GET("/api/seasons")),
  })
}

export function useRaces(season: number | null) {
  const api = useApiClient()
  return useQuery({
    queryKey: ["races", season],
    enabled: season !== null,
    queryFn: async () => unwrap(await api.GET("/api/races", { params: { query: { season: season ?? 0 } } })),
  })
}

export function useRace(season: number, round: number, enabled = true) {
  const api = useApiClient()
  return useQuery({
    queryKey: ["race", season, round],
    enabled,
    queryFn: async () =>
      unwrap(await api.GET("/api/races/{season}/{rnd}", { params: { path: { season, rnd: round } } })),
  })
}

const simKey = (season: number, round: number, driver: string, stints: StintIn[]) => [
  "simulate",
  season,
  round,
  driver,
  stints.map((s) => `${s.compound}:${s.start_lap}-${s.end_lap}`).join("|"),
]

/**
 * Runs the what-if for the current strategy. It re-runs whenever the strategy changes and keeps showing the
 * last result while the next one loads, so dragging a stop doesn't flash the page.
 */
export function useSimulation(season: number, round: number, driver: string, stints: StintIn[]) {
  const api = useApiClient()
  return useQuery({
    queryKey: simKey(season, round, driver, stints),
    enabled: driver !== "" && stints.length > 0,
    placeholderData: keepPreviousData,
    queryFn: async () =>
      unwrap(
        await api.POST("/api/races/{season}/{rnd}/simulate", {
          params: { path: { season, rnd: round } },
          body: { driver, stints, rivals_react: true },
        })
      ),
  })
}

/** Runs several strategies at once, for the plan cards that show their result before you pick one. */
export function useSimulations(season: number, round: number, driver: string, strategies: StintIn[][]) {
  const api = useApiClient()
  return useQueries({
    queries: strategies.map((stints) => ({
      queryKey: simKey(season, round, driver, stints),
      enabled: driver !== "",
      queryFn: async () =>
        unwrap(
          await api.POST("/api/races/{season}/{rnd}/simulate", {
            params: { path: { season, rnd: round } },
            body: { driver, stints, rivals_react: true },
          })
        ),
    })),
  })
}
