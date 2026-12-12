import createClient from "openapi-fetch"

import type { paths } from "@/types/api_relap"
import type { ErrorBody } from "@/types/relap"

// Same-origin: Next forwards /api/* to the backend (see next.config.ts).
export const createApiClient = (baseUrl = "") => createClient<paths>({ baseUrl })

export type ApiClient = ReturnType<typeof createApiClient>

export class ApiError extends Error {
  readonly code: string | undefined
  readonly status: number

  constructor(status: number, body: Partial<ErrorBody> | undefined) {
    super(body?.detail ?? `Request failed (${status})`)
    this.name = "ApiError"
    this.status = status
    this.code = body?.code
  }
}

/** Unwraps an openapi-fetch result: returns the data or throws an ApiError with the backend's message. */
export function unwrap<T>(result: { data?: T; error?: unknown; response: Response }): T {
  if (result.data !== undefined) return result.data
  throw new ApiError(result.response.status, result.error as Partial<ErrorBody> | undefined)
}
