import { ViewTransition } from "react"

/**
 * Which way a link goes, so the page slides the matching way. Going deeper (a race, the changelog) slides the new
 * page in from the right; going back to the race list slides it in from the left.
 */
export const FORWARD = ["nav-forward"]
export const BACK = ["nav-back"]

// A link with no direction gets a plain crossfade. Updates inside a page never animate from here.
const BY_TYPE = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page-fade" }

/**
 * Wraps a page's content (everything below the header) so moving between pages animates instead of cutting.
 * The header stays put and only crossfades, so there's one steady thing on screen while the content moves.
 * Browsers without view transitions simply swap the page as before.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={BY_TYPE} exit={BY_TYPE} default="none">
      {children}
    </ViewTransition>
  )
}
