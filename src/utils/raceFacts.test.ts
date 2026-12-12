import { interruptions, interruptionText } from "./raceFacts"

const laps = (statuses: string[]) => ({ laps: statuses.map((status) => ({ status })) }) as never

describe("interruptions", () => {
  it("counts each period once", () => {
    const r = interruptions(laps(["green", "sc", "sc", "green", "vsc", "green", "sc", "red", "green"]))
    expect(r).toEqual({ sc: 2, vsc: 1, red: 1 })
  })

  it("reads a clean race as none", () => {
    expect(interruptionText(interruptions(laps(["green", "green"])))).toBe("None")
  })

  it("writes the counts in words", () => {
    expect(interruptionText({ sc: 1, vsc: 2, red: 0 })).toBe("1 safety car, 2 virtual")
  })
})
