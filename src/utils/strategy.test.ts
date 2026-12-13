import { addStop, removeStop, sameStrategy, setCompound, setPitLap, toStintIn } from "./strategy"

const twoStop = [
  { compound: "MEDIUM", start_lap: 1, end_lap: 18 },
  { compound: "HARD", start_lap: 19, end_lap: 36 },
  { compound: "SOFT", start_lap: 37, end_lap: 52 },
]

describe("strategy editing", () => {
  it("drops the start age from a real stint", () => {
    expect(toStintIn({ compound: "SOFT", start_lap: 1, end_lap: 10, start_age: 2 } as never)).toEqual({
      compound: "SOFT",
      start_lap: 1,
      end_lap: 10,
    })
  })

  it("compares strategies by compound and laps", () => {
    expect(
      sameStrategy(
        twoStop,
        twoStop.map((s) => ({ ...s }))
      )
    ).toBe(true)
    expect(sameStrategy(twoStop, setCompound(twoStop, 0, "SOFT"))).toBe(false)
    expect(sameStrategy(twoStop, twoStop.slice(1))).toBe(false)
  })

  it("moves a pit stop and keeps the next stint joined on", () => {
    const moved = setPitLap(twoStop, 0, 22)
    expect(moved[0]).toMatchObject({ end_lap: 22 })
    expect(moved[1]).toMatchObject({ start_lap: 23, end_lap: 36 })
  })

  it("keeps a pit stop inside its stint and before the next one ends", () => {
    expect(setPitLap(twoStop, 0, -5)[0]?.end_lap).toBe(2) // never lap 1
    expect(setPitLap(twoStop, 0, 99)[0]?.end_lap).toBe(35)
    expect(setPitLap(twoStop, 2, 40)).toBe(twoStop)
  })

  it("adds a stop by splitting the last stint onto another compound", () => {
    const added = addStop(twoStop, ["SOFT", "MEDIUM", "HARD"], 52)
    expect(added).toHaveLength(4)
    expect(added[2]).toEqual({ compound: "SOFT", start_lap: 37, end_lap: 44 })
    expect(added[3]).toEqual({ compound: "MEDIUM", start_lap: 45, end_lap: 52 })
  })

  it("won't split a stint shorter than four laps", () => {
    const short = [{ compound: "SOFT", start_lap: 50, end_lap: 52 }]
    expect(addStop(short, ["SOFT", "HARD"], 52)).toBe(short)
    expect(addStop([], ["SOFT"], 52)).toEqual([])
  })

  it("removes a stop by merging into the next stint", () => {
    const removed = removeStop(twoStop, 0)
    expect(removed).toEqual([
      { compound: "HARD", start_lap: 1, end_lap: 36 },
      { compound: "SOFT", start_lap: 37, end_lap: 52 },
    ])
    expect(removeStop(twoStop, 2)).toBe(twoStop)
  })
})
