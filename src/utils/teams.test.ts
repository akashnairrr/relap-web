import { teamColour } from "./teams"

describe("teamColour", () => {
  it("knows team names across eras", () => {
    expect(teamColour("McLaren")).toBe("#ff8000")
    expect(teamColour("Red Bull Racing")).toBe("#3671c6")
    expect(teamColour("Racing Point")).toBe(teamColour("Aston Martin"))
  })

  it("gives unknown teams a steady colour", () => {
    expect(teamColour("Vector")).toBe(teamColour("Vector"))
    expect(teamColour("Vector")).toMatch(/^#[0-9a-f]{6}$/)
  })
})
