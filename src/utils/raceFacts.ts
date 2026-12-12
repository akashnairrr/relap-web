import type { SimResult } from "@/types/relap"

export type Interruptions = { sc: number; vsc: number; red: number }

/** How many safety car, virtual safety car and red flag periods a race had, counted from its lap rows. */
export function interruptions(result: Pick<SimResult, "laps">): Interruptions {
  const out: Interruptions = { sc: 0, vsc: 0, red: 0 }
  let prev = "green"
  for (const lap of result.laps) {
    const s = lap.status
    if (s !== prev && (s === "sc" || s === "vsc" || s === "red")) out[s] += 1
    prev = s
  }
  return out
}

/** "1 safety car, 2 virtual", or "None" for a clean race. */
export function interruptionText({ sc, vsc, red }: Interruptions): string {
  const parts = [
    sc ? `${sc} safety car${sc === 1 ? "" : "s"}` : "",
    vsc ? `${vsc} virtual` : "",
    red ? `${red} red flag${red === 1 ? "" : "s"}` : "",
  ].filter(Boolean)
  return parts.length ? parts.join(", ") : "None"
}
