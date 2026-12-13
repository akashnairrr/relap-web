import Link from "next/link"

import { FORWARD } from "@/components/motion/PageTransition"

import pkg from "../../../package.json"

/** The site's version as a small chip that opens the changelog. Bump it in package.json with each CHANGELOG.md entry. */
export function VersionChip() {
  return (
    <Link
      href="/changelog"
      transitionTypes={FORWARD}
      className="chip version-chip"
      aria-label={`Version ${pkg.version}: see what's new`}
    >
      v{pkg.version}
    </Link>
  )
}
