import type { StintIn } from "@/types/relap"

import { addStop, removeStop, setCompound, setPitLap, toStintIn } from "./strategy"

export type Plan = {
  id: string
  name: string
  detail: string
  stints: StintIn[]
}

const SOFT_ORDER = ["HYPERSOFT", "ULTRASOFT", "SUPERSOFT", "SOFT", "MEDIUM", "HARD", "SUPERHARD"]

/** The softest dry compound on offer. */
export function softest(compounds: string[]): string | undefined {
  return compounds
    .filter((c) => SOFT_ORDER.includes(c))
    .sort((a, b) => SOFT_ORDER.indexOf(a) - SOFT_ORDER.indexOf(b))[0]
}

const WET = ["INTERMEDIATE", "WET"]

/** The API's rule: without wet tyres, a race needs at least two different dry compounds. */
export function legal(stints: StintIn[]): boolean {
  return stints.some((s) => WET.includes(s.compound)) || new Set(stints.map((s) => s.compound)).size >= 2
}

const key = (s: StintIn[]) => s.map((x) => `${x.compound}:${x.start_lap}-${x.end_lap}`).join("|")

/**
 * Ready-made plans built from a driver's real strategy, so a casual fan can start without typing a lap.
 * Plans that come out the same as another one, or that break the two-compound rule, are dropped.
 */
export function makePlans(realStints: StintIn[], laps: number, compounds: string[]): Plan[] {
  const real = realStints.map(toStintIn)
  const plans: Plan[] = [{ id: "real", name: "Real race", detail: "As it happened", stints: real }]
  const first = real[0]

  if (real.length > 1 && first) {
    const earlier = setPitLap(real, 0, first.end_lap - 3)
    const moved = first.end_lap - (earlier[0]?.end_lap ?? first.end_lap)
    if (moved > 0)
      plans.push({
        id: "undercut",
        name: "Undercut",
        detail: `First stop ${moved} lap${moved === 1 ? "" : "s"} earlier`,
        stints: earlier,
      })
    const later = setPitLap(real, 0, first.end_lap + 5)
    const pushed = (later[0]?.end_lap ?? first.end_lap) - first.end_lap
    if (pushed > 0)
      plans.push({
        id: "long",
        name: "Stay out longer",
        detail: `First stop ${pushed} lap${pushed === 1 ? "" : "s"} later`,
        stints: later,
      })
  }

  const extra = addStop(real, compounds, laps)
  if (extra.length > real.length) {
    const soft = softest(compounds)
    const lastIdx = extra.length - 1
    const last = extra[lastIdx]
    // Put the final stop about two thirds through the last stint, on the softest tyre.
    let attack = extra
    if (last) {
      const prev = extra[lastIdx - 1]
      if (prev) {
        const target = prev.start_lap + Math.round((last.end_lap - prev.start_lap) * 0.66)
        attack = setPitLap(extra, lastIdx - 1, target)
      }
      if (soft) attack = setCompound(attack, lastIdx, soft)
    }
    plans.push({
      id: "attack",
      name: "One more stop",
      detail: soft ? `Fresh ${soft.charAt(0) + soft.slice(1).toLowerCase()}s to finish` : "An extra stop late on",
      stints: attack,
    })
  }

  if (real.length > 2) {
    // Skip the last stop, or the latest one that still leaves two compounds.
    for (let i = real.length - 2; i >= 0; i--) {
      const fewer = removeStop(real, i)
      if (!legal(fewer)) continue
      plans.push({
        id: "fewer",
        name: "One stop fewer",
        detail: i === real.length - 2 ? "Skip the last stop" : `Skip stop ${i + 1}`,
        stints: fewer,
      })
      break
    }
  }

  const seen = new Set<string>()
  return plans.filter((p) => {
    if (p.id !== "real" && !legal(p.stints)) return false
    const k = key(p.stints)
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}
