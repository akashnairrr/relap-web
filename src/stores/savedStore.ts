import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import type { StintIn } from "@/types/relap"

export type SavedWhatIf = {
  id: string
  driver: string
  driverName: string
  stints: StintIn[]
  simPosition: number
  realPosition: number
  /** The race's name, for listing saves on the home screen. Older saves don't have it. */
  raceName?: string
  savedAt: string
}

type SavedState = {
  /** Saved what-ifs by race, keyed "season-round". Kept in this browser only. */
  byRace: Record<string, SavedWhatIf[]>
  save: (race: string, item: Omit<SavedWhatIf, "id" | "savedAt">) => void
  remove: (race: string, id: string) => void
}

export const raceKey = (season: number, round: number) => `${season}-${round}`

export const useSavedStore = create<SavedState>()(
  persist(
    (set) => ({
      byRace: {},
      save: (race, item) =>
        set((s) => {
          const list = s.byRace[race] ?? []
          const same = list.find(
            (x) => x.driver === item.driver && JSON.stringify(x.stints) === JSON.stringify(item.stints)
          )
          if (same) return s
          const entry: SavedWhatIf = { ...item, id: `${Date.now()}`, savedAt: new Date().toISOString() }
          return { byRace: { ...s.byRace, [race]: [entry, ...list].slice(0, 20) } }
        }),
      remove: (race, id) =>
        set((s) => ({ byRace: { ...s.byRace, [race]: (s.byRace[race] ?? []).filter((x) => x.id !== id) } })),
    }),
    // Loaded after the first render (see Providers), so the server and browser render the same page first.
    { name: "relap-saved", storage: createJSONStorage(() => localStorage), skipHydration: true }
  )
)
