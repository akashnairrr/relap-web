import { fireEvent, render, screen } from "@testing-library/react"

import { StintTimeline } from "./StintTimeline"

const stints = [
  { compound: "MEDIUM", start_lap: 1, end_lap: 20 },
  { compound: "HARD", start_lap: 21, end_lap: 52 },
]

function setup(over: Partial<Parameters<typeof StintTimeline>[0]> = {}) {
  const onChange = jest.fn()
  const onBegin = jest.fn()
  render(
    <StintTimeline
      stints={stints}
      realStints={stints}
      totalLaps={52}
      compounds={["SOFT", "MEDIUM", "HARD"]}
      compoundsRun={["MEDIUM", "HARD"]}
      estimatedCompounds={[]}
      onBegin={onBegin}
      onChange={onChange}
      onUndo={jest.fn()}
      canUndo={false}
      onReset={jest.fn()}
      changed={false}
      {...over}
    />
  )
  return { onChange, onBegin }
}

describe("StintTimeline", () => {
  it("exposes each stop as a slider a screen reader can read", () => {
    setup()
    const handle = screen.getByRole("slider", { name: "Pit stop 1" })
    expect(handle).toHaveAttribute("aria-valuenow", "20")
    expect(handle).toHaveAttribute("aria-valuetext", "pit on lap 20 of 52")
  })

  it("moves a stop with the arrow keys", () => {
    const { onChange, onBegin } = setup()
    fireEvent.keyDown(screen.getByRole("slider", { name: "Pit stop 1" }), { key: "ArrowRight" })
    expect(onBegin).toHaveBeenCalled()
    expect(onChange).toHaveBeenCalledWith([
      { compound: "MEDIUM", start_lap: 1, end_lap: 21 },
      { compound: "HARD", start_lap: 22, end_lap: 52 },
    ])
  })

  it("moves a stop with the stepper, the tap alternative to dragging", () => {
    const { onChange } = setup()
    fireEvent.click(screen.getByRole("button", { name: "Stop 1" }))
    fireEvent.click(screen.getByRole("button", { name: "Pit stop 1 one lap earlier" }))
    expect(onChange).toHaveBeenCalledWith([
      { compound: "MEDIUM", start_lap: 1, end_lap: 19 },
      { compound: "HARD", start_lap: 20, end_lap: 52 },
    ])
  })

  it("changes the tyres after a stop, and marks tyres the driver didn't run", () => {
    const { onChange } = setup()
    fireEvent.click(screen.getByRole("button", { name: "Stop 1" }))
    fireEvent.click(screen.getByRole("button", { name: /Soft/ }))
    expect(onChange).toHaveBeenCalledWith([
      { compound: "MEDIUM", start_lap: 1, end_lap: 20 },
      { compound: "SOFT", start_lap: 21, end_lap: 52 },
    ])
    expect(screen.getByRole("button", { name: /Soft/ })).toHaveTextContent("from other cars")
  })

  it("marks tyres nobody ran as estimated", () => {
    setup({ estimatedCompounds: ["SOFT"] })
    expect(screen.getByRole("button", { name: /Soft/ })).toHaveTextContent("estimated")
  })

  it("drops the two-tyre warning once wet-weather tyres are on", () => {
    setup({
      compounds: ["MEDIUM", "INTERMEDIATE"],
      stints: [
        { compound: "INTERMEDIATE", start_lap: 1, end_lap: 20 },
        { compound: "INTERMEDIATE", start_lap: 21, end_lap: 52 },
      ],
    })
    expect(screen.queryByText(/two different dry tyres/)).toBeNull()
  })

  it("warns when a dry race uses one tyre type", () => {
    setup({
      stints: [
        { compound: "HARD", start_lap: 1, end_lap: 20 },
        { compound: "HARD", start_lap: 21, end_lap: 52 },
      ],
    })
    expect(screen.getByText(/two different dry tyres/)).toBeInTheDocument()
  })

  it("adds a stop", () => {
    const { onChange } = setup()
    fireEvent.click(screen.getByRole("button", { name: "Add stop" }))
    expect(onChange.mock.calls[0]?.[0]).toHaveLength(3)
  })
})
