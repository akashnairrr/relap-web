// Headers the site adds when it forwards /api to the backend, so the API can rate-limit per visitor.
// The browser never calls the API directly, so without these the API sees only Vercel's servers.
// The secret proves to the API that the visitor address came from this site and not from the caller.

export const PROXY_HEADER = "x-relap-proxy-secret"
export const CLIENT_IP_HEADER = "x-relap-client-ip"

/** The visitor's address: Vercel overwrites X-Forwarded-For with it, so a visitor can't make one up. */
export function visitorIp(headers: Headers): string | null {
  const first = headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  return first || headers.get("x-real-ip")?.trim() || null
}

/** The request headers to send to the API: anything the caller sent under our names is dropped first. */
export function withVisitorHeaders(incoming: Headers, secret: string | undefined): Headers {
  const headers = new Headers(incoming)
  headers.delete(PROXY_HEADER)
  headers.delete(CLIENT_IP_HEADER)
  const ip = visitorIp(incoming)
  if (secret && ip) {
    headers.set(PROXY_HEADER, secret)
    headers.set(CLIENT_IP_HEADER, ip)
  }
  return headers
}
