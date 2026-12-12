import { create } from "zustand"

import type { StintIn } from "@/types/relap"

type StrategyState = {
  driver: string
  stints: StintIn[]
  /** Picks a driver and starts from their real strategy. */
  pickDriver: (driver: string, realStints: StintIn[]) => void
  setStints: (stints: StintIn[]) => void
  reset: () => void
}

export const useStrategyStore = create<StrategyState>((set) => ({
  driver: "",
  stints: [],
  pickDriver: (driver, realStints) => set({ driver, stints: realStints }),
  setStints: (stints) => set({ stints }),
  reset: () => set({ driver: "", stints: [] }),
}))
