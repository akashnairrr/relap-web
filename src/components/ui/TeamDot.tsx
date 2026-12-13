import Box from "@mui/material/Box"

import { teamColour } from "@/utils/teams"

/** A small team-colour mark beside a driver's name. Decorative: the name and team are always written out. */
export function TeamDot({ team, size = 10 }: { team: string; size?: number }) {
  return (
    <Box
      component="span"
      aria-hidden="true"
      sx={{
        display: "inline-block",
        flex: "none",
        width: size,
        height: size,
        borderRadius: "50%",
        bgcolor: teamColour(team),
        boxShadow: "0 0 0 2px rgba(0,0,0,0.35)",
      }}
    />
  )
}
