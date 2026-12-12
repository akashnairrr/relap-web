import { compoundColour, titleCase } from "./compounds"

describe("compounds", () => {
  it("colours known compounds and greys out the rest", () => {
    expect(compoundColour("SOFT")).toBe("#e8382d")
    expect(compoundColour("INTERMEDIATE")).toBe("#43b02a")
    expect(compoundColour("UNKNOWN")).toBe("#8a8f98")
    expect(compoundColour(null)).toBe("#8a8f98")
  })

  it("title-cases a compound name", () => {
    expect(titleCase("MEDIUM")).toBe("Medium")
  })
})
