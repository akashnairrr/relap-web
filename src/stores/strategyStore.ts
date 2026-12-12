import { create } from "zustand"

import type { StintIn } from "@/types/relap"

type StrategyState = {
  /** The race this strategy belongs to, "season-round". */
  race: string
  driver: string
  stints: StintIn[]
  set: (race: string, driver: string, stints: StintIn[]) => void
  reset: () => void
}

export const useStrategyStore = create<StrategyState>((set) => ({
  race: "",
  driver: "",
  stints: [],
  set: (race, driver, stints) => set({ race, driver, stints }),
  reset: () => set({ race: "", driver: "", stints: [] }),
}))
