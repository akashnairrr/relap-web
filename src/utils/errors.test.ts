import { ApiError, NetworkError } from "@/lib/apiClient"

import { describeError, retryDelay, shortError, shouldRetry } from "./errors"

const api = (status: number, code?: string, detail = "From the API.", params: Record<string, unknown> = {}) =>
  new ApiError(status, code ? { detail, code, params, request_id: "req-1" } : "<html>Bad gateway</html>")

describe("describeError", () => {
  it.each([
    ["race_not_found", 404, "race_missing", "We can't find that race", false],
    ["not_found", 404, "race_missing", "We can't find that race", false],
    ["race_not_processed", 404, "race_not_ready", "This race isn't ready yet", false],
    ["invalid_strategy", 400, "invalid_strategy", "That plan breaks a race rule", false],
    ["driver_not_in_race", 404, "driver_missing", "That driver isn't in this race", false],
    ["driver_has_no_laps", 400, "driver_no_laps", "No race to change for this driver", false],
    ["rate_limited", 429, "rate_limited", "That's a lot of what-ifs at once", true],
    ["busy", 503, "busy", "ReLap is busy right now", true],
    ["validation_error", 422, "bad_request", "That request didn't look right", false],
    ["internal_error", 500, "server", "The simulator hit an error", true],
  ])("maps the API's %s to a plain message", (code, status, kind, title, retryable) => {
    const v = describeError(api(status, code))
    expect(v).toMatchObject({ kind, title, retryable, reference: "req-1" })
    expect(v.message).not.toMatch(/something went wrong/i)
  })

  it("shows the API's own reason for a broken plan", () => {
    expect(describeError(api(400, "invalid_strategy", "Use at least two dry compounds.")).message).toBe(
      "Use at least two dry compounds."
    )
  })

  it("keeps the API's words for a missing round", () => {
    expect(describeError(api(404, "race_not_found", "There's no round 30 in 2024.")).message).toMatch(
      /^There's no round 30 in 2024\. Pick one/
    )
  })

  it("says how long to wait when rate limited", () => {
    const v = describeError(api(429, "rate_limited", "Slow down.", { retry_after: 12 }))
    expect(v.retryAfter).toBe(12)
    expect(v.message).toBe("Give it 12 seconds, then try again.")
  })

  it.each([502, 503, 504])("reads a %i without the API's own body as the server waking up", (status) => {
    expect(describeError(api(status))).toMatchObject({ kind: "waking", retryable: true })
  })

  it("reads other bare server errors as a server error", () => {
    expect(describeError(api(500)).kind).toBe("server")
    expect(describeError(api(404)).kind).toBe("race_missing")
    expect(describeError(api(418)).kind).toBe("unknown")
  })

  it("tells offline, timeout and failed requests apart", () => {
    expect(describeError(new NetworkError("offline")).kind).toBe("offline")
    expect(describeError(new NetworkError("failed"), false).kind).toBe("offline")
    expect(describeError(new NetworkError("timeout")).kind).toBe("timeout")
    expect(describeError(new NetworkError("failed")).kind).toBe("network")
  })

  it("falls back to a gentle message for anything else", () => {
    expect(describeError(new Error("boom"))).toMatchObject({ kind: "unknown", retryable: true })
    expect(describeError("not even an error").kind).toBe("unknown")
  })
})

describe("shortError", () => {
  it("gives a few words for a chip", () => {
    expect(shortError(describeError(api(400, "invalid_strategy")))).toBe("Breaks a rule")
    expect(shortError(describeError(api(503)))).toBe("Waking up")
    expect(shortError(describeError(api(500, "internal_error")))).toBe("Couldn't load")
  })
})

describe("retries", () => {
  it("never retries a broken plan or a missing race", () => {
    expect(shouldRetry(0, api(400, "invalid_strategy"))).toBe(false)
    expect(shouldRetry(0, api(404, "race_not_found"))).toBe(false)
    expect(shouldRetry(0, new NetworkError("offline"))).toBe(false)
  })

  it("keeps trying a waking server for a while, and other passing troubles briefly", () => {
    expect(shouldRetry(4, api(503))).toBe(true)
    expect(shouldRetry(5, api(503))).toBe(false)
    expect(shouldRetry(0, api(500, "internal_error"))).toBe(true)
    expect(shouldRetry(1, api(500, "internal_error"))).toBe(false)
  })

  it("waits as long as the API asks, or a growing wait otherwise", () => {
    expect(retryDelay(0, api(429, "rate_limited", "x", { retry_after: 7 }))).toBe(7000)
    expect(retryDelay(0, api(503))).toBe(8000)
    expect(retryDelay(1, new NetworkError("failed"))).toBe(2000)
    expect(retryDelay(10, new NetworkError("failed"))).toBe(15000)
  })
})
