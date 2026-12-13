/** One "### Added" style group of changes inside a release. */
export interface ChangeGroup {
  title: string
  items: string[]
}

/** One "## 0.1.0 - 2026-12-13" section of CHANGELOG.md. */
export interface Release {
  version: string
  date: string | null
  /** Plain lines written under the version heading, before the first group. */
  notes: string[]
  groups: ChangeGroup[]
}

const RELEASE_HEADING = /^##\s+\[?([^\]\s]+)\]?(?:\s+-\s+(\d{4}-\d{2}-\d{2}))?\s*$/
const GROUP_HEADING = /^###\s+(.+?)\s*$/
const ITEM = /^[-*]\s+(.*)$/

/**
 * Reads the Keep a Changelog sections of CHANGELOG.md, newest first, as the file lists them.
 * The Unreleased section is left out, since the site only shows versions that went out.
 * An item that runs onto a second, indented line is joined back into one.
 */
export function parseChangelog(markdown: string): Release[] {
  const releases: Release[] = []
  let release: Release | null = null
  let group: ChangeGroup | null = null

  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trim()
    if (line.startsWith("## ")) {
      const match = RELEASE_HEADING.exec(line)
      const version = match?.[1] ?? line.slice(3).trim()
      group = null
      release =
        version.toLowerCase() === "unreleased" ? null : { version, date: match?.[2] ?? null, notes: [], groups: [] }
      if (release) releases.push(release)
      continue
    }
    if (!release || !line || line.startsWith("[")) continue

    const groupMatch = GROUP_HEADING.exec(line)
    if (groupMatch?.[1]) {
      group = { title: groupMatch[1], items: [] }
      release.groups.push(group)
      continue
    }

    const itemMatch = ITEM.exec(line)
    if (itemMatch?.[1] !== undefined) {
      if (!group) {
        group = { title: "Changes", items: [] }
        release.groups.push(group)
      }
      group.items.push(itemMatch[1])
    } else if (group && group.items.length > 0 && /^\s/.test(raw)) {
      group.items[group.items.length - 1] += ` ${line}`
    } else if (!group) {
      release.notes.push(line)
    }
  }

  return releases
}

/** Splits a changelog line into plain text and `code` spans, so the page can show code without parsing Markdown. */
export function splitCode(text: string): { text: string; code: boolean }[] {
  return text
    .split(/(`[^`]+`)/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("`") && part.endsWith("`") && part.length > 1
        ? { text: part.slice(1, -1), code: true }
        : { text: part, code: false }
    )
}

/** "2026-12-13" as "13 Dec 2026", read as a calendar day so no time zone moves it. */
export function formatReleaseDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number)
  if (!y || !m || !d) return date
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
}
