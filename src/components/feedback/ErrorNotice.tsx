"use client"

import ButtonBase from "@mui/material/ButtonBase"
import { useEffect, useRef } from "react"

import { useOnline } from "@/hooks/useLoadingState"
import { describeError, type ErrorView } from "@/utils/errors"

/**
 * One error, said plainly, with a way out. `focus` moves keyboard and screen reader focus to it, for errors that
 * replace the whole page; inline errors only announce themselves.
 */
export function ErrorNotice({
  error,
  view,
  onRetry,
  retrying = false,
  focus = false,
  compact = false,
  children,
}: {
  error?: unknown
  view?: ErrorView
  onRetry?: () => void
  retrying?: boolean
  focus?: boolean
  compact?: boolean
  children?: React.ReactNode
}) {
  const online = useOnline()
  const v = view ?? describeError(error, online)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (focus) ref.current?.focus()
  }, [focus])

  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={focus ? -1 : undefined}
      className={`notice ${compact ? "compact" : ""}`}
      data-kind={v.kind}
    >
      <p className="notice-title">{v.title}</p>
      <p className="notice-text">{v.message}</p>
      {(onRetry && v.retryable) || children ? (
        <div className="notice-actions">
          {onRetry && v.retryable && (
            <ButtonBase type="button" className="btn" onClick={onRetry} disabled={retrying}>
              {retrying ? "Trying again…" : "Try again"}
            </ButtonBase>
          )}
          {children}
        </div>
      ) : null}
      {v.reference && !compact && <p className="notice-ref small muted">Reference: {v.reference}</p>}
    </div>
  )
}
