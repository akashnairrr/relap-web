export const COMPOUND_COLOURS: Record<string, string> = {
  HYPERSOFT: "#f6a6c8",
  ULTRASOFT: "#a64dff",
  SUPERSOFT: "#e8382d",
  SOFT: "#e8382d",
  MEDIUM: "#f5c518",
  HARD: "#e9e9e9",
  SUPERHARD: "#ff8c1a",
  INTERMEDIATE: "#43b02a",
  WET: "#0067ad",
}

/** Intermediates and full wets: running one lifts the two-compound rule. */
export function isWet(compound: string | null | undefined): boolean {
  return compound === "INTERMEDIATE" || compound === "WET"
}

const UNKNOWN_COLOUR = "#8a8f98"

export function compoundColour(compound: string | null | undefined): string {
  return (compound && COMPOUND_COLOURS[compound]) || UNKNOWN_COLOUR
}

export function titleCase(s: string): string {
  return s.charAt(0) + s.slice(1).toLowerCase()
}

const LIGHT_TEXT = new Set(["SOFT", "SUPERSOFT", "ULTRASOFT", "WET"])

/** Text colour that reads on a compound's colour. */
export function compoundText(compound: string | null | undefined): string {
  return compound && LIGHT_TEXT.has(compound) ? "#fff" : "#111"
}

/** The one-letter tyre mark, as printed on the sidewall. */
export function compoundLetter(compound: string): string {
  if (compound === "SUPERSOFT") return "SS"
  if (compound === "ULTRASOFT") return "US"
  if (compound === "HYPERSOFT") return "HS"
  if (compound === "SUPERHARD") return "SH"
  return compound.charAt(0)
}
