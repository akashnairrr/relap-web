import type { SimResult } from "@/types/relap"

import fixture from "./__fixtures__/demo-two-stop.json"
import { buildStory, headToHead, pitLaps, resultSentence } from "./story"

const result = fixture as unknown as SimResult

describe("buildStory", () => {
  const story = buildStory(result, 22, 0.31)

  it("tells the race in lap order, from lights out to the flag", () => {
    expect(story[0]?.title).toBe("Lights out")
    expect(story.at(-1)?.title).toBe("Chequered flag")
    const laps = story.map((m) => m.lap)
    expect(laps).toEqual([...laps].sort((a, b) => a - b))
  })

  it("has a stop for each pit lap of the what-if", () => {
    const stops = story.filter((m) => m.title === "Box, box").map((m) => m.lap)
    expect(stops).toEqual(pitLaps(result.sim_stints))
  })

  it("groups laps stuck behind the same car", () => {
    const stuck = story.filter((m) => m.title.startsWith("Stuck behind"))
    expect(stuck.length).toBeGreaterThan(0)
    expect(stuck.length).toBeLessThanOrEqual(result.held.length)
  })

  it("marks the flag as key when the result changed", () => {
    expect(story.at(-1)?.key).toBe(true)
  })
})

describe("headToHead and resultSentence", () => {
  it("compares stops and places", () => {
    const vs = headToHead(result)
    expect(vs.find((v) => v.label === "Pit stops")).toMatchObject({ real: 1, mine: 2 })
    expect(vs.find((v) => v.label === "Finishing place")).toMatchObject({
      real: result.final.real_position,
      mine: result.final.sim_position,
    })
  })

  it("says what the change did in one sentence", () => {
    expect(resultSentence(result)).toBe(
      `2 stops, first on lap 14, loses ${result.final.sim_position - result.final.real_position} places, finishing P${result.final.sim_position}.`
    )
  })
})
