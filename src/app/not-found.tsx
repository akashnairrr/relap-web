import AppBar from "@mui/material/AppBar"
import type { Metadata } from "next"
import Link from "next/link"

import { BACK, PageTransition } from "@/components/motion/PageTransition"

export const metadata: Metadata = { title: "Page not found" }

/** Any address the site doesn't have, including a race address with a season or round that isn't a number. */
export default function NotFound() {
  return (
    <>
      <AppBar component="header" position="sticky" elevation={0} className="appbar">
        <Link href="/" transitionTypes={BACK} className="barbtn" aria-label="Back to races">
          ‹ Races
        </Link>
      </AppBar>
      <PageTransition>
        <div className="page-message">
          <h1>Page not found</h1>
          <p className="muted">There&apos;s nothing at this address. The race list has every race you can open.</p>
          <Link href="/" transitionTypes={BACK} className="btn primary">
            See the races
          </Link>
        </div>
      </PageTransition>
    </>
  )
}
