const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** "2024-05-26" -> "26 May". Reads the date as written, with no time zone shift. */
export function shortDate(iso: string | null | undefined): string {
  if (!iso) return ""
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!m) return iso
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? ""}`.trim()
}

/** Places gained (positive) or lost (negative) as words: "+2 places", "−1 place", "Same as real". */
export function placeChange(gained: number): string {
  if (gained === 0) return "Same as real"
  const n = Math.abs(gained)
  return `${gained > 0 ? "+" : "−"}${n} place${n === 1 ? "" : "s"}`
}

export function signedSeconds(t: number): string {
  if (Math.abs(t) < 0.05) return "0.0 s"
  return `${t > 0 ? "+" : "−"}${Math.abs(t).toFixed(1)} s`
}
