"use client"

import { useMutation, useQuery } from "@tanstack/react-query"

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

export function useRace(season: number, round: number) {
  const api = useApiClient()
  return useQuery({
    queryKey: ["race", season, round],
    queryFn: async () =>
      unwrap(await api.GET("/api/races/{season}/{rnd}", { params: { path: { season, rnd: round } } })),
  })
}

export function useSimulation(season: number, round: number) {
  const api = useApiClient()
  return useMutation({
    mutationFn: async ({ driver, stints }: { driver: string; stints: StintIn[] }) =>
      unwrap(
        await api.POST("/api/races/{season}/{rnd}/simulate", {
          params: { path: { season, rnd: round } },
          body: { driver, stints },
        })
      ),
  })
}
