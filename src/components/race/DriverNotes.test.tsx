import { render, screen } from "@testing-library/react"

import type { Driver } from "@/types/relap"

import { DriverNotes } from "./DriverNotes"

const driver: Driver = {
  code: "LEC",
  name: "Charles Leclerc",
  team: "Ferrari",
  grid: 3,
  official_position: 4,
  status: "Finished",
  laps: 55,
  real_stints: [
    { compound: "MEDIUM", start_lap: 1, end_lap: 28, start_age: 1, estimated: false },
    { compound: "HARD", start_lap: 29, end_lap: 43, start_age: 1, estimated: true },
    { compound: "SOFT", start_lap: 44, end_lap: 55, start_age: 1, estimated: false },
  ],
  compounds_run: ["MEDIUM", "SOFT"],
  can_change: true,
  timing_note: "Their lap times put them P17 at the flag, but the official result is P4.",
}

describe("DriverNotes", () => {
  it("says which tyres were guessed and why the timing looks wrong", () => {
    render(<DriverNotes driver={driver} />)
    expect(screen.getByText(/laps 29 to 43, so the hard is a guess/)).toBeInTheDocument()
    expect(screen.getByText(/P17 at the flag/)).toBeInTheDocument()
  })

  it("shows nothing when the data is complete", () => {
    const { container } = render(
      <DriverNotes driver={{ ...driver, real_stints: [driver.real_stints[0]!], timing_note: null }} />
    )
    expect(container).toBeEmptyDOMElement()
  })
})
