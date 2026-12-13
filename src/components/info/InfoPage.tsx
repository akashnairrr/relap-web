import AppBar from "@mui/material/AppBar"
import Link from "next/link"

import { BACK, PageTransition } from "@/components/motion/PageTransition"

import { formatReleaseDate } from "@/utils/changelog"

type Props = {
  /** Short name in the top bar. */
  barTitle: string
  /** The page's one heading. */
  heading: string
  intro: React.ReactNode
  /** An ISO date shown as "Last updated", for pages whose wording matters later (privacy, terms). */
  updated?: string
  children: React.ReactNode
}

/** A page of plain reading (FAQ, privacy, terms): the top bar back to the races, a heading and a narrow column. */
export function InfoPage({ barTitle, heading, intro, updated, children }: Props) {
  return (
    <>
      <AppBar component="header" position="sticky" elevation={0} className="appbar">
        <Link href="/" transitionTypes={BACK} className="barbtn" aria-label="Back to races">
          ‹ Races
        </Link>
        <div className="title">{barTitle}</div>
      </AppBar>

      <PageTransition>
        <article className="info-page">
          <h1>{heading}</h1>
          {updated ? (
            <p className="muted small">
              Last updated <time dateTime={updated}>{formatReleaseDate(updated)}</time>
            </p>
          ) : null}
          <div className="info-intro">{intro}</div>
          {children}
        </article>
      </PageTransition>
    </>
  )
}

/** One titled part of an info page. The id lets other pages link straight to it. */
export function InfoSection({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="info-section" aria-labelledby={id ? `${id}-title` : undefined}>
      <h2 id={id ? `${id}-title` : undefined}>{title}</h2>
      {children}
    </section>
  )
}
