import { makePlans, softest } from "./plans"

const oneStop = [
  { compound: "MEDIUM", start_lap: 1, end_lap: 22 },
  { compound: "HARD", start_lap: 23, end_lap: 52 },
]

describe("makePlans", () => {
  it("builds plans around a one-stop", () => {
    const plans = makePlans(oneStop, 52, ["SOFT", "MEDIUM", "HARD"])
    expect(plans.map((p) => p.id)).toEqual(["real", "undercut", "long", "attack"])
    expect(plans[1]?.stints[0]?.end_lap).toBe(19)
    expect(plans[2]?.stints[0]?.end_lap).toBe(27)
    const attack = plans[3]?.stints ?? []
    expect(attack).toHaveLength(3)
    expect(attack.at(-1)?.compound).toBe("SOFT")
    expect(attack.at(-1)?.end_lap).toBe(52)
  })

  it("offers one stop fewer on a two-stop", () => {
    const twoStop = [
      { compound: "SOFT", start_lap: 1, end_lap: 15 },
      { compound: "MEDIUM", start_lap: 16, end_lap: 35 },
      { compound: "SOFT", start_lap: 36, end_lap: 52 },
    ]
    const fewer = makePlans(twoStop, 52, ["SOFT", "MEDIUM", "HARD"]).find((p) => p.id === "fewer")
    // Skipping the last stop would leave softs only, which the API refuses, so the first stop goes instead.
    expect(fewer?.detail).toBe("Skip stop 1")
    expect(fewer?.stints).toEqual([
      { compound: "MEDIUM", start_lap: 1, end_lap: 35 },
      { compound: "SOFT", start_lap: 36, end_lap: 52 },
    ])
  })

  it("keeps stints joined lap to lap", () => {
    for (const p of makePlans(oneStop, 52, ["SOFT", "MEDIUM", "HARD"])) {
      p.stints.forEach((s, i) => {
        const next = p.stints[i + 1]
        if (next) expect(next.start_lap).toBe(s.end_lap + 1)
      })
    }
  })

  it("never moves a stop onto lap 1", () => {
    const early = [
      { compound: "INTERMEDIATE", start_lap: 1, end_lap: 3 },
      { compound: "SOFT", start_lap: 4, end_lap: 52 },
    ]
    for (const p of makePlans(early, 52, ["SOFT", "MEDIUM", "HARD", "INTERMEDIATE"])) {
      expect(p.stints[0]?.end_lap).toBeGreaterThanOrEqual(2)
    }
  })

  it("never offers a plan on a single dry compound", () => {
    const twoStop = [
      { compound: "SOFT", start_lap: 1, end_lap: 15 },
      { compound: "SOFT", start_lap: 16, end_lap: 35 },
      { compound: "MEDIUM", start_lap: 36, end_lap: 52 },
    ]
    for (const p of makePlans(twoStop, 52, ["SOFT", "MEDIUM", "HARD"])) {
      expect(new Set(p.stints.map((s) => s.compound)).size).toBeGreaterThanOrEqual(2)
    }
  })
})

describe("softest", () => {
  it("picks the softest compound on offer", () => {
    expect(softest(["HARD", "MEDIUM", "SOFT"])).toBe("SOFT")
    expect(softest(["HARD", "MEDIUM"])).toBe("MEDIUM")
    expect(softest(["MEDIUM", "INTERMEDIATE", "WET"])).toBe("MEDIUM")
  })
})
