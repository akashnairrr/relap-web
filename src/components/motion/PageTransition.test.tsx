import { render, screen } from "@testing-library/react"

import { BACK, FORWARD, PageTransition } from "./PageTransition"

describe("PageTransition", () => {
  it("renders the page content as is", () => {
    render(
      <PageTransition>
        <p>Race list</p>
      </PageTransition>
    )
    expect(screen.getByText("Race list")).toBeInTheDocument()
  })

  it("names the two directions the CSS animates", () => {
    expect(FORWARD).toEqual(["nav-forward"])
    expect(BACK).toEqual(["nav-back"])
  })
})
