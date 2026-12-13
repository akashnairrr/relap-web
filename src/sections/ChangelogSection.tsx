import AppBar from "@mui/material/AppBar"
import Link from "next/link"

import { BACK, PageTransition } from "@/components/motion/PageTransition"

import { type Release, formatReleaseDate, splitCode } from "@/utils/changelog"

function Line({ text }: { text: string }) {
  return <>{splitCode(text).map((part, i) => (part.code ? <code key={i}>{part.text}</code> : part.text))}</>
}

/** Every released version of the site, newest first, as written in CHANGELOG.md. */
export function ChangelogSection({ releases }: { releases: Release[] }) {
  return (
    <>
      <AppBar component="header" position="sticky" elevation={0} className="appbar">
        <Link href="/" transitionTypes={BACK} className="barbtn" aria-label="Back to races">
          ‹ Races
        </Link>
        <div className="title">What&apos;s new</div>
      </AppBar>

      <PageTransition>
        <div className="changelog">
          <h1>Changelog</h1>
          <p className="muted">Every version of the ReLap site and what changed in it, newest first.</p>

          {releases.length === 0 ? (
            <p className="muted">No versions yet.</p>
          ) : (
            <ol className="releases">
              {releases.map((release, index) => (
                <li key={release.version} className="release panel" id={`v${release.version}`}>
                  <header className="release-head">
                    <h2>
                      <span className="vh">Version </span>v{release.version}
                    </h2>
                    {index === 0 ? <span className="chip latest">Latest</span> : null}
                    {release.date ? (
                      <time className="muted small" dateTime={release.date}>
                        {formatReleaseDate(release.date)}
                      </time>
                    ) : null}
                  </header>
                  {release.notes.map((note, i) => (
                    <p key={i} className="release-note">
                      <Line text={note} />
                    </p>
                  ))}
                  {release.groups.map((group) => (
                    <section key={group.title} className="release-group">
                      <h3>{group.title}</h3>
                      <ul>
                        {group.items.map((item, i) => (
                          <li key={i}>
                            <Line text={item} />
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </li>
              ))}
            </ol>
          )}
        </div>
      </PageTransition>
    </>
  )
}
