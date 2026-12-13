import Paper from "@mui/material/Paper"
import Skeleton from "@mui/material/Skeleton"

/**
 * Placeholders shaped like the content they stand for, so the page doesn't jump when it arrives. They're hidden
 * from screen readers, which hear the one `label` instead.
 */

function Busy({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div aria-busy="true">
      <span className="vh" role="status">
        {label}
      </span>
      <div aria-hidden="true" className={className}>
        {children}
      </div>
    </div>
  )
}

export function Line({ width = "100%", height }: { width?: number | string; height?: number }) {
  return <Skeleton variant="text" width={width} height={height} />
}

export function Block({
  height,
  width = "100%",
  round = 12,
}: {
  height: number
  width?: number | string
  round?: number
}) {
  return <Skeleton variant="rounded" width={width} height={height} sx={{ borderRadius: `${round}px` }} />
}

/** A chip-sized placeholder for a result that's still being worked out. */
export function ChipSkeleton({ width = 72 }: { width?: number }) {
  return (
    <span aria-hidden="true" className="chip-sk">
      <Skeleton variant="rounded" width={width} height={24} sx={{ borderRadius: "999px" }} />
    </span>
  )
}

/** The season slider on the home page. */
export function ScrubberSkeleton() {
  return (
    <div className="scrub" aria-hidden="true">
      <div className="scrub-head">
        <Line width={180} />
        <Block width={104} height={40} />
      </div>
      <Block height={44} />
      <div className="scrub-ends">
        <Line width={60} />
        <Line width={60} />
      </div>
    </div>
  )
}

/** The four facts, tyre bar and one-tap what-ifs of a race preview, without its heading. */
export function PreviewBodySkeleton() {
  return (
    <>
      <div className="facts">
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <Line width="50%" height={16} />
            <Line width="80%" height={22} />
          </div>
        ))}
      </div>
      <Block height={20} round={6} />
      <Line width={180} height={24} />
      <div className="tries">
        {[0, 1, 2].map((i) => (
          <Block key={i} height={56} />
        ))}
      </div>
      <Block height={48} />
    </>
  )
}

/** The whole race preview card on the home page. */
export function RacePreviewSkeleton() {
  return (
    <Paper component="section" className="preview">
      <Busy label="Loading the race" className="sk-stack">
        <Line width="45%" height={20} />
        <Line width="70%" height={46} />
        <PreviewBodySkeleton />
      </Busy>
    </Paper>
  )
}

/** The list of a season's races. */
export function RaceListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <Paper component="section" className="panel all-races">
      <Busy label="Loading the races" className="sk-stack">
        <div className="listhead">
          <Line width={140} height={30} />
          <Line width={80} />
        </div>
        <ul className="races">
          {Array.from({ length: rows }, (_, i) => (
            <li key={i} className="race-row sk-row">
              <Skeleton variant="rounded" width={32} height={32} sx={{ borderRadius: "8px" }} />
              <span className="nm">
                <Line width="60%" height={22} />
                <Line width="40%" height={18} />
              </span>
            </li>
          ))}
        </ul>
      </Busy>
    </Paper>
  )
}

/** The plan cards on the what-if page. */
export function PlanCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="plans" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="plan sk-plan">
          <span className="h">
            <Line width="40%" />
            <ChipSkeleton width={56} />
          </span>
          <Line width="70%" height={18} />
          <Block height={14} round={6} />
        </div>
      ))}
    </div>
  )
}

/** The result sentence under "Your finish" while a what-if is worked out. */
export function ResultTextSkeleton() {
  return (
    <span aria-hidden="true" className="sk-lines">
      <Line width="95%" />
      <Line width="70%" />
    </span>
  )
}

/** The race panel beside the plan: scoreline, tabs and the key moments feed. */
export function RaceCentreSkeleton({ label = "Working out the race" }: { label?: string }) {
  return (
    <Paper component="section" className="panel">
      <Busy label={label} className="sk-stack">
        <Line width={160} height={30} />
        <div className="sk-score">
          <Block height={64} />
          <Block height={64} />
        </div>
        <Block height={44} />
        {[0, 1, 2, 3].map((i) => (
          <Block key={i} height={64} />
        ))}
      </Busy>
    </Paper>
  )
}

/** The whole what-if page while its race loads. */
export function WhatIfSkeleton() {
  return (
    <div className="whatif">
      <div className="stack">
        <Paper component="section" className="panel">
          <Busy label="Loading the race" className="sk-stack">
            <Line width={80} height={18} />
            <Block height={48} />
            <Line width={140} height={30} />
            <Line width="70%" height={18} />
            <PlanCardsSkeleton />
          </Busy>
        </Paper>
        <Paper component="section" className="panel" aria-hidden="true">
          <div className="sk-stack">
            <Line width={120} height={30} />
            <div className="result">
              <div>
                <Line width={80} height={18} />
                <Line width={70} height={52} />
              </div>
              <ChipSkeleton width={88} />
            </div>
            <Line width="90%" />
            <Block height={120} />
          </div>
        </Paper>
      </div>
      <div className="side" aria-hidden="true">
        <Paper component="section" className="panel">
          <div className="sk-stack">
            <Line width={160} height={30} />
            <div className="sk-score">
              <Block height={64} />
              <Block height={64} />
            </div>
            <Block height={44} />
            {[0, 1, 2].map((i) => (
              <Block key={i} height={64} />
            ))}
          </div>
        </Paper>
      </div>
    </div>
  )
}
