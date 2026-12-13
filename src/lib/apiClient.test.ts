/** @jest-environment node */

import { ApiError, guardedFetch, NetworkError, REQUEST_TIMEOUT_MS, unwrap } from "./apiClient"

describe("unwrap", () => {
  it("returns the data", () => {
    expect(unwrap({ data: { ok: true }, response: new Response() })).toEqual({ ok: true })
  })

  it("throws the API's own error body as an ApiError", () => {
    const body = { detail: "Busy.", code: "busy", params: { retry_after: 5 }, request_id: "abc" }
    try {
      unwrap({ error: body, response: new Response(null, { status: 503 }) })
      throw new Error("expected a throw")
    } catch (e) {
      expect(e).toBeInstanceOf(ApiError)
      expect(e).toMatchObject({ status: 503, code: "busy", retryAfter: 5, requestId: "abc", message: "Busy." })
    }
  })

  it("keeps the status but no code when something else answered", () => {
    const res = new Response(null, { status: 502, headers: { "Retry-After": "9" } })
    expect(() => unwrap({ error: "<html>Bad gateway</html>", response: res })).toThrow(
      expect.objectContaining({ status: 502, code: undefined, retryAfter: 9 })
    )
  })
})

describe("guardedFetch", () => {
  const realFetch = global.fetch
  afterEach(() => {
    global.fetch = realFetch
  })

  const request = (signal?: AbortSignal) => ({ signal, url: "http://localhost/api/seasons" }) as unknown as Request

  it("turns a failed request into a NetworkError", async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError("Failed to fetch"))
    await expect(guardedFetch(request())).rejects.toBeInstanceOf(NetworkError)
  })

  it("times out a request that never answers", async () => {
    jest.useFakeTimers()
    global.fetch = jest.fn(
      (_req: Request, init?: RequestInit) =>
        new Promise<Response>((_, reject) =>
          init?.signal?.addEventListener("abort", () => reject(new Error("aborted")))
        )
    ) as typeof fetch
    const pending = guardedFetch(request())
    jest.advanceTimersByTime(REQUEST_TIMEOUT_MS)
    await expect(pending).rejects.toMatchObject({ name: "NetworkError", reason: "timeout" })
    jest.useRealTimers()
  })

  it("passes on a request the page cancelled", async () => {
    const controller = new AbortController()
    controller.abort()
    const abort = new DOMException("Aborted", "AbortError")
    global.fetch = jest.fn().mockRejectedValue(abort)
    await expect(guardedFetch(request(controller.signal))).rejects.toBe(abort)
  })
})
