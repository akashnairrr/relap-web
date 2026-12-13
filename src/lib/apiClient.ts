import createClient from "openapi-fetch"

import type { paths } from "@/types/api_relap"
import type { ErrorBody } from "@/types/relap"

/** How long one request may take. Long enough for the API to wake from sleep, which can take most of a minute. */
export const REQUEST_TIMEOUT_MS = 75_000

/** The request never got an answer: no connection, the browser went offline, or it took too long. */
export class NetworkError extends Error {
  readonly reason: "offline" | "timeout" | "failed"

  constructor(reason: NetworkError["reason"], cause?: unknown) {
    super(
      reason === "timeout"
        ? "The request took too long"
        : reason === "offline"
          ? "You're offline"
          : "The request didn't reach the server",
      { cause }
    )
    this.name = "NetworkError"
    this.reason = reason
  }
}

const isOffline = () => typeof navigator !== "undefined" && navigator.onLine === false

/** fetch with a time limit, turning a failed or timed-out request into a NetworkError the pages can explain. */
export function guardedFetch(request: Request): Promise<Response> {
  // Built by hand rather than with AbortSignal.any, which older phones don't have.
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, REQUEST_TIMEOUT_MS)
  const cancel = () => controller.abort()
  request.signal?.addEventListener("abort", cancel)
  return fetch(request, { signal: controller.signal })
    .catch((error: unknown) => {
      // A page leaving or a newer request cancelling this one isn't an error worth showing: pass it on as is.
      if (request.signal?.aborted) throw error
      if (timedOut) throw new NetworkError("timeout", error)
      throw new NetworkError(isOffline() ? "offline" : "failed", error)
    })
    .finally(() => {
      clearTimeout(timer)
      request.signal?.removeEventListener("abort", cancel)
    })
}

// Same-origin: Next forwards /api/* to the backend (see next.config.ts).
export const createApiClient = (baseUrl = "") => createClient<paths>({ baseUrl, fetch: guardedFetch })

export type ApiClient = ReturnType<typeof createApiClient>

/**
 * The API answered with an error. `code` is set when the answer was the API's own error body; it's missing
 * when something in front of the API answered instead, as happens while the free server is waking up.
 */
export class ApiError extends Error {
  readonly code: ErrorBody["code"] | undefined
  readonly status: number
  readonly params: Record<string, unknown>
  readonly requestId: string | undefined
  readonly retryAfter: number | undefined

  constructor(status: number, body: unknown, retryAfterHeader?: string | null) {
    const b = isErrorBody(body) ? body : undefined
    super(b?.detail ?? `Request failed (${status})`)
    this.name = "ApiError"
    this.status = status
    this.code = b?.code
    this.params = b?.params ?? {}
    this.requestId = b?.request_id ?? undefined
    const fromParams = this.params.retry_after
    const fromHeader = retryAfterHeader ? Number(retryAfterHeader) : NaN
    this.retryAfter = typeof fromParams === "number" ? fromParams : Number.isFinite(fromHeader) ? fromHeader : undefined
  }
}

function isErrorBody(body: unknown): body is ErrorBody {
  return (
    typeof body === "object" &&
    body !== null &&
    typeof (body as { code?: unknown }).code === "string" &&
    typeof (body as { detail?: unknown }).detail === "string"
  )
}

/** Unwraps an openapi-fetch result: returns the data or throws an ApiError with the backend's message. */
export function unwrap<T>(result: { data?: T; error?: unknown; response: Response }): T {
  if (result.data !== undefined) return result.data
  throw new ApiError(result.response.status, result.error, result.response.headers?.get?.("Retry-After"))
}
