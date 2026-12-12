export const COMPOUND_COLOURS: Record<string, string> = {
  HYPERSOFT: "#f6a6c8",
  ULTRASOFT: "#a64dff",
  SUPERSOFT: "#e8382d",
  SOFT: "#e8382d",
  MEDIUM: "#f5c518",
  HARD: "#e9e9e9",
  SUPERHARD: "#ff8c1a",
}

const UNKNOWN_COLOUR = "#8a8f98"

export function compoundColour(compound: string | null | undefined): string {
  return (compound && COMPOUND_COLOURS[compound]) || UNKNOWN_COLOUR
}

export function titleCase(s: string): string {
  return s.charAt(0) + s.slice(1).toLowerCase()
}
