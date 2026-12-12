/** Team colours for the driver picker dot. Unknown teams get a steady colour from their name. */
const TEAM_COLOURS: [RegExp, string][] = [
  [/red bull/i, "#3671c6"],
  [/ferrari/i, "#e8002d"],
  [/mercedes/i, "#27f4d2"],
  [/mclaren/i, "#ff8000"],
  [/aston martin|racing point|force india/i, "#229971"],
  [/alpine|renault/i, "#0093cc"],
  [/williams/i, "#64c4ff"],
  [/racing bulls|^rb\b|alphatauri|toro rosso/i, "#6692ff"],
  [/sauber|alfa romeo|audi/i, "#52e252"],
  [/haas/i, "#b6babd"],
  [/cadillac/i, "#c0c0c0"],
]

const FALLBACK = ["#36c2b4", "#ff7a59", "#a98bff", "#f2c94c", "#6fcf97", "#56ccf2", "#eb5757", "#bb6bd9"]

export function teamColour(team: string): string {
  const hit = TEAM_COLOURS.find(([re]) => re.test(team))
  if (hit) return hit[1]
  let h = 0
  for (const ch of team) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return FALLBACK[h % FALLBACK.length] ?? FALLBACK[0]!
}
