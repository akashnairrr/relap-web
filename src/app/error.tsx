"use client"

import AppBar from "@mui/material/AppBar"
import Link from "next/link"

import { BACK, PageTransition } from "@/components/motion/PageTransition"

import { ErrorNotice } from "@/components/feedback/ErrorNotice"

/** Catches anything a page throws, so a crash shows a way back instead of a blank screen. */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <AppBar component="header" position="sticky" elevation={0} className="appbar">
        <Link href="/" transitionTypes={BACK} className="barbtn" aria-label="Back to races">
          ‹ Races
        </Link>
      </AppBar>
      <PageTransition>
        <div className="page-message">
          <h1>This page ran into a problem</h1>
          <ErrorNotice error={error} onRetry={retry} focus>
            <Link href="/" transitionTypes={BACK} className="btn">
              Back to races
            </Link>
          </ErrorNotice>
        </div>
      </PageTransition>
    </>
  )
}
