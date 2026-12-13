import ArrowDownwardRounded from "@mui/icons-material/ArrowDownwardRounded"
import ArrowUpwardRounded from "@mui/icons-material/ArrowUpwardRounded"
import RemoveRounded from "@mui/icons-material/RemoveRounded"
import Chip, { type ChipProps } from "@mui/material/Chip"

import { placeChange } from "@/utils/format"

/** Places gained or lost, in words with an arrow, so colour is never the only cue. */
export function PlaceChip({ gained, label, ...rest }: { gained: number; label?: string } & Omit<ChipProps, "label">) {
  const Icon = gained > 0 ? ArrowUpwardRounded : gained < 0 ? ArrowDownwardRounded : RemoveRounded
  return (
    <Chip
      size="small"
      icon={<Icon aria-hidden="true" sx={{ fontSize: "1rem !important" }} />}
      label={label ?? placeChange(gained)}
      color={gained > 0 ? "gain" : gained < 0 ? "loss" : "default"}
      variant={gained === 0 ? "outlined" : "filled"}
      {...rest}
    />
  )
}
