import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import demoRace from "@/components/home/__fixtures__/demo-race.json"
import { ApiClientProvider } from "@/contexts/ApiClientProvider"
import type { ApiClient } from "@/lib/apiClient"
import sim from "@/utils/__fixtures__/demo-two-stop.json"

import { HomeSection } from "./HomeSection"

const race = (round: number, name: string, status = "ready") => ({
  season: 2024,
  round,
  event_name: name,
  country: null,
  location: name.split(" ")[0],
  race_date: `2024-0${round}-10`,
  status,
  within_one: 19,
  drivers: 20,
})

const races = [
  race(1, "Bahrain Grand Prix"),
  race(2, "Saudi Arabian Grand Prix"),
  race(3, "Upcoming Grand Prix", "upcoming"),
]
const ok = (data: unknown) => ({ data, response: { status: 200 } })

// A stand-in for the API: 2025 has no races ready yet, so the API points the home screen at 2024.
const client = {
  GET: jest.fn(async (path: string, opts?: { params?: { query?: { season?: number } } }) => {
    if (path === "/api/seasons") return ok({ seasons: [2025, 2024], default_season: 2024, note: "" })
    if (path === "/api/races") {
      const season = opts?.params?.query?.season
      return ok({ season, races: season === 2024 ? races : [], note: "" })
    }
    return ok({ ...demoRace, season: 2024, round: 2 })
  }),
  POST: jest.fn(async () => ok(sim)),
} as unknown as ApiClient

function setup(api: ApiClient = client) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={qc}>
      <ApiClientProvider client={api}>
        <HomeSection />
      </ApiClientProvider>
    </QueryClientProvider>
  )
}

describe("HomeSection", () => {
  it("opens on the default season and previews the latest ready race", async () => {
    setup()
    const slider = await screen.findByRole("slider")
    expect(slider).toHaveAttribute("aria-valuetext", "Round 2, Saudi Arabian Grand Prix")
    expect(await screen.findByText("Ana Arlington")).toBeInTheDocument()
    expect(await screen.findByText("1 safety car")).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: /What if Ana had/ })).toBeInTheDocument()
    expect(screen.getAllByText(/P11 · −6 places/).length).toBeGreaterThan(0)
  })

  it("moves the preview with the scrubber and explains races that can't be opened", async () => {
    setup()
    await screen.findByRole("slider")
    fireEvent.click(screen.getByRole("button", { name: "Next race" }))
    expect(screen.getByRole("heading", { level: 2, name: "Upcoming Grand Prix" })).toBeInTheDocument()
    expect(screen.getByText(/hasn't been raced yet/)).toBeInTheDocument()
  })
  it("explains a sleeping simulator and loads once you try again", async () => {
    let calls = 0
    const waking = {
      ...client,
      GET: jest.fn(async (path: string, opts?: { params?: { query?: { season?: number } } }) => {
        if (path === "/api/seasons" && calls++ === 0) {
          return { error: "<html>Service Unavailable</html>", response: { status: 503 } }
        }
        return (client.GET as jest.Mock)(path, opts)
      }),
    } as unknown as ApiClient
    setup(waking)
    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent("The simulator is waking up")
    expect(alert).not.toHaveTextContent("Something went wrong")
    fireEvent.click(screen.getByRole("button", { name: "Try again" }))
    expect(await screen.findByRole("slider")).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument())
  })

  it("says which rule a one-tap what-if breaks instead of dropping it", async () => {
    const real = JSON.stringify(demoRace.drivers[0]!.real_stints.map((s) => [s.compound, s.start_lap, s.end_lap]))
    const strict = {
      ...client,
      POST: jest.fn(
        async (
          _path: string,
          opts: { body: { stints: { compound: string; start_lap: number; end_lap: number }[] } }
        ) => {
          const asked = JSON.stringify(opts.body.stints.map((s) => [s.compound, s.start_lap, s.end_lap]))
          if (asked === real) return ok(sim)
          return {
            error: { detail: "Use at least two dry compounds.", code: "invalid_strategy", params: {} },
            response: { status: 400 },
          }
        }
      ),
    } as unknown as ApiClient
    setup(strict)
    expect((await screen.findAllByText("Use at least two dry compounds.")).length).toBeGreaterThan(0)
    expect(screen.getAllByText("Breaks a rule").length).toBeGreaterThan(0)
    expect(screen.queryByText("Not allowed")).not.toBeInTheDocument()
  })
})
