import type { RaceSummary } from "@/types/relap"

import {
  faqJsonLd,
  homeJsonLd,
  INFO_PAGES,
  jsonLdScript,
  raceDescription,
  racePath,
  raceTitle,
  SITE_URL,
  sitemapEntries,
} from "./site"

const race = (round: number, status: RaceSummary["status"]): RaceSummary => ({
  season: 2021,
  round,
  event_name: "Abu Dhabi Grand Prix",
  country: "UAE",
  location: "Yas Island",
  race_date: "2021-12-12",
  status,
  within_one: null,
  drivers: 20,
})

describe("sitemapEntries", () => {
  it("lists home, the changelog, the info pages and only the races that are ready", () => {
    const urls = sitemapEntries([race(22, "ready"), race(23, "upcoming"), race(21, "failed")]).map((e) => e.url)
    expect(urls).toEqual([
      SITE_URL,
      `${SITE_URL}/changelog`,
      `${SITE_URL}/faq`,
      `${SITE_URL}/privacy`,
      `${SITE_URL}/terms`,
      `${SITE_URL}/race/2021/22`,
    ])
  })

  it("still lists the fixed pages when the backend gives no races", () => {
    expect(sitemapEntries([])).toHaveLength(5)
  })

  it("lists every footer page in the sitemap", () => {
    const urls = sitemapEntries([]).map((e) => e.url)
    for (const page of INFO_PAGES) expect(urls).toContain(`${SITE_URL}${page.href}`)
  })
})

describe("race text", () => {
  it("names the race and the season", () => {
    expect(racePath(2021, 22)).toBe("/race/2021/22")
    expect(raceTitle(race(22, "ready"))).toBe("Abu Dhabi Grand Prix 2021 what-if")
    expect(raceDescription(race(22, "ready"))).toContain("2021 Abu Dhabi Grand Prix")
  })
})

describe("structured data", () => {
  it("names the site ReLap", () => {
    const [site, app] = homeJsonLd()
    expect(site?.name).toBe("ReLap")
    expect(app?.name).toBe("ReLap")
  })

  it("turns the FAQ into question and answer pairs", () => {
    const data = faqJsonLd([{ question: "Is it free?", answer: ["Yes.", "No account needed."] }])
    expect(data["@type"]).toBe("FAQPage")
    expect(data.mainEntity[0]?.name).toBe("Is it free?")
    expect(data.mainEntity[0]?.acceptedAnswer.text).toBe("Yes. No account needed.")
  })

  it("escapes < so the JSON can't close its script tag", () => {
    expect(jsonLdScript({ x: "</script>" })).not.toContain("</")
  })
})
