"use client"

import { useOnline, useSlow } from "@/hooks/useLoadingState"

/**
 * Shown under a skeleton when loading takes a while: the free server sleeps when nobody's using it and takes up
 * to a minute to start, so say so rather than leave a skeleton pulsing with no word. Says when the browser is
 * offline too, since loading waits for the connection then.
 */
export function LoadingNote({ loading, delay = 4000 }: { loading: boolean; delay?: number }) {
  const online = useOnline()
  const slow = useSlow(loading, delay)
  const text = !loading
    ? ""
    : !online
      ? "You're offline. This loads once you're back online."
      : slow
        ? "Waking up the simulator. It sleeps when nobody's using it, so this can take up to a minute."
        : ""
  return (
    <p className="small muted loading-note" role="status" aria-live="polite">
      {text}
    </p>
  )
}
