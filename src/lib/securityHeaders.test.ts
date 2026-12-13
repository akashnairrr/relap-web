import { contentSecurityPolicy, securityHeaders } from "./securityHeaders"

describe("securityHeaders", () => {
  it("blocks framing and other sites' scripts in production", () => {
    const csp = contentSecurityPolicy(false)
    expect(csp).toContain("frame-ancestors 'none'")
    expect(csp).toContain("script-src 'self' 'unsafe-inline';")
    expect(csp).not.toContain("unsafe-eval")
    expect(csp).toContain("connect-src 'self'")
    expect(csp).toContain("upgrade-insecure-requests")
  })

  it("allows eval only in development", () => {
    expect(contentSecurityPolicy(true)).toContain("'unsafe-eval'")
    expect(contentSecurityPolicy(true)).not.toContain("upgrade-insecure-requests")
  })

  it("sends each header once", () => {
    const keys = securityHeaders(false).map((h) => h.key)
    expect(new Set(keys).size).toBe(keys.length)
    expect(keys).toEqual(
      expect.arrayContaining(["Content-Security-Policy", "X-Content-Type-Options", "Referrer-Policy"])
    )
  })
})
