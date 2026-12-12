import { placeChange, shortDate, signedSeconds } from "./format"

describe("format", () => {
  it("shortens dates without a time zone shift", () => {
    expect(shortDate("2024-05-26")).toBe("26 May")
    expect(shortDate(null)).toBe("")
  })

  it("words a change of place", () => {
    expect(placeChange(2)).toBe("+2 places")
    expect(placeChange(-1)).toBe("−1 place")
    expect(placeChange(0)).toBe("Same as real")
  })

  it("signs seconds", () => {
    expect(signedSeconds(1.88)).toBe("+1.9 s")
    expect(signedSeconds(-0.5)).toBe("−0.5 s")
    expect(signedSeconds(0.01)).toBe("0.0 s")
  })
})
