import { CLIENT_IP_HEADER, PROXY_HEADER, visitorIp, withVisitorHeaders } from "./visitorHeaders"

describe("visitorHeaders", () => {
  it("takes the first forwarded address", () => {
    expect(visitorIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7")
    expect(visitorIp(new Headers({ "x-real-ip": "198.51.100.9" }))).toBe("198.51.100.9")
    expect(visitorIp(new Headers())).toBeNull()
  })

  it("adds the secret and the visitor address", () => {
    const out = withVisitorHeaders(new Headers({ "x-forwarded-for": "203.0.113.7" }), "s3cret")
    expect(out.get(PROXY_HEADER)).toBe("s3cret")
    expect(out.get(CLIENT_IP_HEADER)).toBe("203.0.113.7")
  })

  it("drops headers a caller made up, and adds nothing without a secret", () => {
    const sent = new Headers({
      [PROXY_HEADER]: "guess",
      [CLIENT_IP_HEADER]: "1.2.3.4",
      "x-forwarded-for": "203.0.113.7",
    })
    const out = withVisitorHeaders(sent, undefined)
    expect(out.get(PROXY_HEADER)).toBeNull()
    expect(out.get(CLIENT_IP_HEADER)).toBeNull()
  })
})
