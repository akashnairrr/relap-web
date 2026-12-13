/** @jest-environment node */
import { readFileSync } from "node:fs"
import { join } from "node:path"

import { formatReleaseDate, parseChangelog, splitCode } from "./changelog"

const sample = `# Changelog

Intro text.

## [Unreleased]

### Added

- Something not out yet.

## [0.2.0] - 2027-01-04

A short summary of the release.

### Added

- New thing with \`code\` in it.
- A long line that goes
  onto a second line.

### Fixed

* A bug.

## 0.1.0 - 2026-12-13

- A change with no group.

[Unreleased]: https://example.com/compare
[0.2.0]: https://example.com/releases/0.2.0
`

describe("parseChangelog", () => {
  const releases = parseChangelog(sample)

  it("lists released versions newest first and leaves out Unreleased", () => {
    expect(releases.map((r) => r.version)).toEqual(["0.2.0", "0.1.0"])
    expect(releases.map((r) => r.date)).toEqual(["2027-01-04", "2026-12-13"])
  })

  it("keeps notes, groups and items, joining wrapped lines", () => {
    const [latest] = releases
    expect(latest?.notes).toEqual(["A short summary of the release."])
    expect(latest?.groups).toEqual([
      { title: "Added", items: ["New thing with `code` in it.", "A long line that goes onto a second line."] },
      { title: "Fixed", items: ["A bug."] },
    ])
  })

  it("puts items with no group under Changes and skips link references", () => {
    expect(releases[1]?.groups).toEqual([{ title: "Changes", items: ["A change with no group."] }])
  })

  it("reads a version heading without a date", () => {
    expect(parseChangelog("## 1.0.0\n- x")[0]).toMatchObject({ version: "1.0.0", date: null })
  })
})

describe("splitCode", () => {
  it("splits out code spans", () => {
    expect(splitCode("Use `pnpm dev` now")).toEqual([
      { text: "Use ", code: false },
      { text: "pnpm dev", code: true },
      { text: " now", code: false },
    ])
  })
})

describe("formatReleaseDate", () => {
  it("shows a calendar day", () => {
    expect(formatReleaseDate("2026-12-13")).toBe("13 Dec 2026")
    expect(formatReleaseDate("soon")).toBe("soon")
  })
})

describe("CHANGELOG.md", () => {
  const root = join(__dirname, "..", "..")
  const releases = parseChangelog(readFileSync(join(root, "CHANGELOG.md"), "utf8"))
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { version: string }

  it("has the package.json version as its newest release, so the version chip and the page agree", () => {
    expect(releases[0]?.version).toBe(pkg.version)
  })

  it("dates every release", () => {
    for (const r of releases) expect(r.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
