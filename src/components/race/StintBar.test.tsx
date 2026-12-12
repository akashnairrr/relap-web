import { render } from "@testing-library/react"

import { StintBar } from "./StintBar"

describe("StintBar", () => {
  it("sizes each stint by its share of the race", () => {
    const { container } = render(
      <StintBar
        stints={[
          { compound: "SOFT", start_lap: 1, end_lap: 13 },
          { compound: "HARD", start_lap: 14, end_lap: 52 },
        ]}
        totalLaps={52}
      />
    )
    const parts = container.querySelectorAll(".stintbar > div")
    expect(parts).toHaveLength(2)
    expect((parts[0] as HTMLElement).style.width).toBe("25%")
    expect(parts[1]).toHaveTextContent("H")
  })
})
