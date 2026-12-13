import AppBar from "@mui/material/AppBar"
import Link from "next/link"

import { Line, WhatIfSkeleton } from "@/components/feedback/Skeletons"
import { BACK, PageTransition } from "@/components/motion/PageTransition"

/** Shown while the race page itself is on its way, before its data starts loading. */
export default function RaceLoading() {
  return (
    <>
      <AppBar component="header" position="sticky" elevation={0} className="appbar">
        <Link href="/" transitionTypes={BACK} className="barbtn" aria-label="Back to races">
          ‹ Races
        </Link>
        <div className="title" aria-hidden="true">
          <Line width={200} height={22} />
          <Line width={120} height={16} />
        </div>
      </AppBar>
      <PageTransition>
        <WhatIfSkeleton />
      </PageTransition>
    </>
  )
}
