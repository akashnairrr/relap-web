import { fireEvent, render, screen } from "@testing-library/react"

import { StrategyEditor } from "./StrategyEditor"

const stints = [
  { compound: "MEDIUM", start_lap: 1, end_lap: 20 },
  { compound: "HARD", start_lap: 21, end_lap: 52 },
]

function setup() {
  const onChange = jest.fn()
  render(
    <StrategyEditor
      stints={stints}
      laps={52}
      compounds={["SOFT", "MEDIUM", "HARD"]}
      compoundsRun={["MEDIUM", "HARD"]}
      onChange={onChange}
    />
  )
  return onChange
}

describe("StrategyEditor", () => {
  it("marks compounds the driver didn't run as field data", () => {
    setup()
    expect(screen.getAllByRole("option", { name: "Soft (field data)" })).toHaveLength(2)
  })

  it("moves the pit lap", () => {
    const onChange = setup()
    fireEvent.change(screen.getByLabelText("Stint 1 pit lap"), { target: { value: "25" } })
    expect(onChange).toHaveBeenCalledWith([
      { compound: "MEDIUM", start_lap: 1, end_lap: 25 },
      { compound: "HARD", start_lap: 26, end_lap: 52 },
    ])
  })

  it("adds and removes stops", () => {
    const onChange = setup()
    fireEvent.click(screen.getByRole("button", { name: "Add a stop" }))
    expect(onChange.mock.calls[0][0]).toHaveLength(3)
    fireEvent.click(screen.getByRole("button", { name: "Remove stop" }))
    expect(onChange.mock.calls[1][0]).toEqual([{ compound: "HARD", start_lap: 1, end_lap: 52 }])
  })
})
