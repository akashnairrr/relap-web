import { readFileSync } from "node:fs"
import { join } from "node:path"

import type { Metadata } from "next"

import { ChangelogSection } from "@/sections/ChangelogSection"
import { parseChangelog } from "@/utils/changelog"

export const metadata: Metadata = {
  title: "What's new · ReLap",
  description: "Every version of the ReLap site and what changed in it.",
}

// CHANGELOG.md is read once at build time, so the page is plain static HTML.
export const dynamic = "force-static"

export default function ChangelogPage() {
  const releases = parseChangelog(readFileSync(join(process.cwd(), "CHANGELOG.md"), "utf8"))
  return <ChangelogSection releases={releases} />
}
