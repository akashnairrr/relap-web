import type { SimResult, StintIn } from "@/types/relap"

import { titleCase } from "./compounds"
import { signedSeconds } from "./format"

export type Moment = {
  lap: number
  title: string
  text: string
  why: string
  key: boolean
}

const TYRE_WHY: Record<string, string> = {
  SOFT: "Softs are the fastest but wear out quickest.",
  MEDIUM: "Mediums are a middle ground on speed and wear.",
  HARD: "Hards are slower but last the longest.",
}

const tyreWhy = (c: string) => TYRE_WHY[c] ?? `${titleCase(c)}s were on offer this weekend.`

const nameOf = (result: SimResult, code: string) =>
  result.classification
    .find((c) => c.code === code)
    ?.name.split(" ")
    .at(-1) ?? code

/** Pit laps of a strategy: the last lap of every stint but the final one. */
export const pitLaps = (stints: StintIn[]) => stints.slice(0, -1).map((s) => s.end_lap)

/**
 * The what-if race told as moments, like a match centre feed: stops, safety cars, cars passed or held up, the flag.
 * Key moments are the ones that changed the result.
 */
export function buildStory(result: SimResult, pitLoss: number, scFactor: number): Moment[] {
  const out: Moment[] = []
  const laps = result.laps
  const first = laps[0]
  const changed = !result.unchanged
  if (first) {
    out.push({
      lap: 1,
      title: "Lights out",
      text: `${result.driver_name} is P${first.sim_position ?? "?"} after the first lap.`,
      why: "Nothing changes until the first stop that differs from the real race.",
      key: false,
    })
  }

  let neutral = false
  for (const r of laps) {
    const isNeutral = r.status === "sc" || r.status === "vsc" || r.status === "red"
    if (isNeutral && !neutral) {
      const label = r.status === "vsc" ? "Virtual safety car" : r.status === "red" ? "Red flag" : "Safety car"
      out.push({
        lap: r.lap,
        title: label,
        text: "The field slows down.",
        why: `A stop now costs about ${Math.round(pitLoss * scFactor)} s instead of ${Math.round(pitLoss)} s, because everyone else is going slowly too.`,
        key: false,
      })
    }
    neutral = isNeutral

    if (r.sim_pit === "in") {
      const next = laps.find((x) => x.lap === r.lap + 1)
      const tyre = next?.sim_compound ?? r.sim_compound
      out.push({
        lap: r.lap,
        title: "Box, box",
        text: `Pits for ${titleCase(tyre)}s${next?.sim_position ? ` and rejoins P${next.sim_position}` : ""}.`,
        why: `A stop costs about ${Math.round(isNeutral ? pitLoss * scFactor : pitLoss)} s here. ${tyreWhy(tyre)}`,
        key: changed && r.real_pit !== "in",
      })
    } else if (changed && r.real_pit === "in") {
      out.push({
        lap: r.lap,
        title: "Stays out",
        text: "The real race pitted on this lap.",
        why: "Staying out keeps track position but the old tyres keep getting slower.",
        key: false,
      })
    }
  }

  for (const p of result.passes) {
    out.push({
      lap: p.lap,
      title: `Passes ${nameOf(result, p.driver)}`,
      text: "Gains a place on track.",
      why: "Quick enough over this lap to make the move, usually thanks to fresher tyres.",
      key: true,
    })
  }

  // Group laps stuck behind the same car into one moment.
  const held = [...result.held].sort((a, b) => a.lap - b.lap)
  for (let i = 0; i < held.length;) {
    const h = held[i]!
    let j = i + 1
    let loss = h.loss
    while (j < held.length && held[j]!.driver === h.driver && held[j]!.lap - held[j - 1]!.lap <= 1) {
      loss += held[j]!.loss
      j++
    }
    const n = j - i
    out.push({
      lap: h.lap,
      title: `Stuck behind ${nameOf(result, h.driver)}`,
      text: `Loses ${loss.toFixed(1)} s over ${n} lap${n === 1 ? "" : "s"}.`,
      why: "Faster, but not by enough to pass, so the car ahead sets the pace.",
      key: loss >= 1,
    })
    i = j
  }

  const f = result.final
  const diff = f.real_position - f.sim_position
  out.push({
    lap: f.laps,
    title: "Chequered flag",
    text:
      diff === 0
        ? `Finishes P${f.sim_position}, the same as the real race.`
        : `Finishes P${f.sim_position}, ${Math.abs(diff)} place${Math.abs(diff) === 1 ? "" : "s"} ${diff > 0 ? "up on" : "down on"} the real race.`,
    why: `Race time ${signedSeconds(f.time_delta)} against the real one.`,
    key: changed,
  })

  return out.sort((a, b) => a.lap - b.lap)
}

export type Versus = { label: string; real: number; mine: number; better: "lower" | "higher" }

/** Head-to-head numbers for the real race against the what-if. */
export function headToHead(result: SimResult): Versus[] {
  const mine = result.positions[result.driver] ?? { real: [], sim: [] }
  const best = (xs: (number | null)[]) => Math.min(...xs.filter((x): x is number => x != null), 99)
  const kinds = (s: StintIn[]) => new Set(s.map((x) => x.compound)).size
  return [
    { label: "Pit stops", real: result.real_stints.length - 1, mine: result.sim_stints.length - 1, better: "lower" },
    { label: "Tyre types used", real: kinds(result.real_stints), mine: kinds(result.sim_stints), better: "higher" },
    { label: "Best place in the race", real: best(mine.real), mine: best(mine.sim), better: "lower" },
    { label: "Finishing place", real: result.final.real_position, mine: result.final.sim_position, better: "lower" },
  ]
}

/** One short sentence for the result card, announced to screen readers when it changes. */
export function resultSentence(result: SimResult): string {
  if (result.unchanged) return "This is the real strategy, so the race plays out as it happened."
  const pits = pitLaps(result.sim_stints)
  const what =
    pits.length === 0
      ? "Running with no stop"
      : pits.length === 1
        ? `Pitting on lap ${pits[0]}`
        : `${pits.length} stops, first on lap ${pits[0]},`
  const g = result.final.real_position - result.final.sim_position
  if (g > 0) return `${what} gains ${g} place${g === 1 ? "" : "s"}, finishing P${result.final.sim_position}.`
  if (g < 0) return `${what} loses ${-g} place${g === -1 ? "" : "s"}, finishing P${result.final.sim_position}.`
  return `${what} changes the race time by ${signedSeconds(result.final.time_delta)} but not the place.`
}
