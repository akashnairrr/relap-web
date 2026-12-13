import { ApiError, NetworkError } from "@/lib/apiClient"

/**
 * Every error the site can show, in one place: what went wrong in plain words, and whether trying again
 * can help. Pages and components show these and never the raw error.
 */
export type ErrorKind =
  | "race_missing"
  | "race_not_ready"
  | "invalid_strategy"
  | "driver_missing"
  | "driver_no_laps"
  | "rate_limited"
  | "busy"
  | "waking"
  | "offline"
  | "timeout"
  | "network"
  | "server"
  | "bad_request"
  | "unknown"

export type ErrorView = {
  kind: ErrorKind
  title: string
  message: string
  /** True when the same request may work if sent again. */
  retryable: boolean
  /** Seconds the API asked us to wait before trying again. */
  retryAfter?: number
  /** The API's request id, for matching a report to its logs. */
  reference?: string
}

const seconds = (n: number) => (n === 1 ? "a second" : `${n} seconds`)

/** Turns anything thrown while loading into the words to show. `online` is the browser's own view. */
export function describeError(error: unknown, online = true): ErrorView {
  if (error instanceof NetworkError) {
    if (error.reason === "offline" || !online) {
      return {
        kind: "offline",
        title: "You're offline",
        message: "Check your connection. This loads again once you're back online.",
        retryable: true,
      }
    }
    if (error.reason === "timeout") {
      return {
        kind: "timeout",
        title: "The simulator took too long",
        message: "It may still be starting up after a quiet spell. Try again in a moment.",
        retryable: true,
      }
    }
    return {
      kind: "network",
      title: "Couldn't reach ReLap",
      message: "The request didn't get through. Check your connection and try again.",
      retryable: true,
    }
  }

  if (!(error instanceof ApiError)) {
    return {
      kind: "unknown",
      title: "Something unexpected happened",
      message: "The page hit a problem it didn't expect. Try again, or reload the page.",
      retryable: true,
    }
  }

  const reference = error.requestId
  const base = { reference, retryAfter: error.retryAfter }

  switch (error.code) {
    case "race_not_found":
    case "not_found":
      return {
        ...base,
        kind: "race_missing",
        title: "We can't find that race",
        message: `${error.code === "race_not_found" ? `${error.message} ` : ""}Pick one from the race list instead.`,
        retryable: false,
      }
    case "race_not_processed":
      return {
        ...base,
        kind: "race_not_ready",
        title: "This race isn't ready yet",
        message: "Its timing data hasn't been loaded, so there's nothing to change yet. Try another race for now.",
        retryable: false,
      }
    case "invalid_strategy":
      return {
        ...base,
        kind: "invalid_strategy",
        title: "That plan breaks a race rule",
        message: error.message,
        retryable: false,
      }
    case "driver_not_in_race":
      return {
        ...base,
        kind: "driver_missing",
        title: "That driver isn't in this race",
        message: "Pick another driver from the list.",
        retryable: false,
      }
    case "driver_has_no_laps":
      return {
        ...base,
        kind: "driver_no_laps",
        title: "No race to change for this driver",
        message: `${error.message} Pick another driver from the list.`,
        retryable: false,
      }
    case "rate_limited":
      return {
        ...base,
        kind: "rate_limited",
        title: "That's a lot of what-ifs at once",
        message: `Give it ${seconds(error.retryAfter ?? 30)}, then try again.`,
        retryable: true,
      }
    case "busy":
      return {
        ...base,
        kind: "busy",
        title: "ReLap is busy right now",
        message: "Lots of what-ifs are running at the moment. Try again in a few seconds.",
        retryable: true,
      }
    case "validation_error":
      return {
        ...base,
        kind: "bad_request",
        title: "That request didn't look right",
        message: "Something in the address or the plan isn't valid. Reload the page or pick the race again.",
        retryable: false,
      }
    case "internal_error":
      return {
        ...base,
        kind: "server",
        title: "The simulator hit an error",
        message: "Something broke on our side while working this out. Try again, or try another plan or race.",
        retryable: true,
      }
    default:
      break
  }

  // No error code: something in front of the API answered. On the free server that almost always means it's
  // asleep and starting up, which shows as a gateway error or a bare 503.
  if (error.status === 502 || error.status === 503 || error.status === 504) {
    return {
      ...base,
      kind: "waking",
      title: "The simulator is waking up",
      message: "It sleeps when nobody's using it and takes up to a minute to start. Try again in a moment.",
      retryable: true,
    }
  }
  if (error.status === 429) {
    return {
      ...base,
      kind: "rate_limited",
      title: "That's a lot of what-ifs at once",
      message: `Give it ${seconds(error.retryAfter ?? 30)}, then try again.`,
      retryable: true,
    }
  }
  if (error.status === 404) {
    return {
      ...base,
      kind: "race_missing",
      title: "We can't find that race",
      message: "Pick one from the race list instead.",
      retryable: false,
    }
  }
  if (error.status >= 500) {
    return {
      ...base,
      kind: "server",
      title: "The simulator hit an error",
      message: "Something broke on our side. Try again in a moment.",
      retryable: true,
    }
  }
  return {
    ...base,
    kind: "unknown",
    title: "Something unexpected happened",
    message: "The simulator answered in a way the page didn't expect. Try again, or reload the page.",
    retryable: true,
  }
}

/** A few words for a small space such as a plan's chip. */
export function shortError(view: ErrorView): string {
  switch (view.kind) {
    case "invalid_strategy":
      return "Breaks a rule"
    case "waking":
      return "Waking up"
    case "offline":
      return "Offline"
    case "rate_limited":
    case "busy":
      return "Try again soon"
    default:
      return "Couldn't load"
  }
}

const MAX_TRIES: Partial<Record<ErrorKind, number>> = {
  // A cold start can take most of a minute, so keep trying quietly while the skeleton shows.
  waking: 5,
  timeout: 1,
  busy: 3,
  rate_limited: 1,
  network: 2,
  server: 1,
}

/** TanStack Query's retry test: only errors that can clear up by themselves get another go. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof NetworkError && error.reason === "offline") return false
  const view = describeError(error)
  return failureCount < (MAX_TRIES[view.kind] ?? 0)
}

/** How long to wait before the next try: what the API asked for, or a growing wait capped at 15 seconds. */
export function retryDelay(attempt: number, error: unknown): number {
  const view = describeError(error)
  if (view.retryAfter !== undefined) return view.retryAfter * 1000
  if (view.kind === "waking") return 8000
  return Math.min(1000 * 2 ** attempt, 15_000)
}
