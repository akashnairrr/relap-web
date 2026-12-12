import type { RaceSummary } from "@/types/relap"

type Unavailable = Exclude<RaceSummary["status"], "ready">

/** Why a race can't be opened yet: a short label for lists, and the rest of a sentence that starts with its name. */
export const UNAVAILABLE: Record<Unavailable, { label: string; why: string }> = {
  upcoming: { label: "Not raced yet", why: "hasn't been raced yet" },
  failed: { label: "No data", why: "couldn't be loaded: the timing data for it is incomplete" },
  not_loaded: { label: "Not loaded yet", why: "isn't loaded yet. It shows up here once the data step has run for it" },
}

export const isReady = (r: Pick<RaceSummary, "status">): boolean => r.status === "ready"

/** "Bahrain Grand Prix hasn't been raced yet." for a race that can't be opened; empty for a ready one. */
export function whyUnavailable(r: Pick<RaceSummary, "status" | "event_name">): string {
  return r.status === "ready" ? "" : `${r.event_name} ${UNAVAILABLE[r.status].why}.`
}
