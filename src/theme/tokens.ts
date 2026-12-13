/** ReLap's colours, taken from the Rewind Tyre logo: near-black, white, signal yellow, with a red reserved for
 * losses. Charts and other SVG read these directly; MUI components read them through the theme. */
export const tokens = {
  bg: "#0b0d12",
  paper: "#13171e",
  raised: "#1a1f28",
  line: "#272d38",
  lineStrong: "#3a4250",
  text: "#f2f2f2",
  muted: "#a6aebb",
  faint: "#6f7887",
  brand: "#ffc906",
  brandInk: "#0b0d12",
  logoRed: "#e4202c",
  gain: "#4fd18b",
  loss: "#ff6b6b",
  real: "#a6aebb",
  field: "#3b4352",
} as const

export const radius = { sm: 10, md: 16, lg: 24 } as const

export const displayFont = 'var(--font-display), "Barlow Condensed", system-ui, sans-serif'
export const bodyFont = 'var(--font-body), system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
