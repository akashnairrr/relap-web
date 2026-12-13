import type { StintIn } from "@/types/relap"

/** A stint without the start age the backend adds to real stints. */
export const toStintIn = ({ compound, start_lap, end_lap }: StintIn): StintIn => ({ compound, start_lap, end_lap })

export function sameStrategy(a: StintIn[], b: StintIn[]): boolean {
  return (
    a.length === b.length &&
    a.every((s, i) => {
      const t = b[i]
      return t !== undefined && s.compound === t.compound && s.start_lap === t.start_lap && s.end_lap === t.end_lap
    })
  )
}

export function setCompound(stints: StintIn[], i: number, compound: string): StintIn[] {
  return stints.map((s, j) => (j === i ? { ...s, compound } : s))
}

/** Moves stint i's pit stop to `lap`, kept between its start and the lap before the next stint ends. */
export function setPitLap(stints: StintIn[], i: number, lap: number): StintIn[] {
  const cur = stints[i]
  const nextStint = stints[i + 1]
  if (!cur || !nextStint) return stints
  // A stop can't be on lap 1: the API refuses it.
  const v = Math.max(cur.start_lap, 2, Math.min(nextStint.end_lap - 1, Math.round(lap)))
  return stints.map((s, j) => {
    if (j === i) return { ...s, end_lap: v }
    if (j === i + 1) return { ...s, start_lap: v + 1 }
    return s
  })
}

/** Splits the last stint in half, onto a different compound. Needs at least 4 laps to split. */
export function addStop(stints: StintIn[], compounds: string[], laps: number): StintIn[] {
  const last = stints.at(-1)
  if (!last) return stints
  const span = last.end_lap - last.start_lap + 1
  if (span < 4) return stints
  const split = last.start_lap + Math.floor(span / 2) - 1
  const other = compounds.find((c) => c !== last.compound) ?? last.compound
  return [
    ...stints.slice(0, -1),
    { compound: last.compound, start_lap: last.start_lap, end_lap: split },
    { compound: other, start_lap: split + 1, end_lap: laps },
  ]
}

/** Removes stint i's stop by merging stint i into the next one. */
export function removeStop(stints: StintIn[], i: number): StintIn[] {
  const cur = stints[i]
  const nextStint = stints[i + 1]
  if (!cur || !nextStint) return stints
  return stints.flatMap((s, j) => {
    if (j === i) return []
    if (j === i + 1) return [{ ...s, start_lap: cur.start_lap }]
    return [s]
  })
}
