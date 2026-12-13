import Card, { type CardProps } from "@mui/material/Card"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"

/** A panel with a kicker heading. The heading is a real h2 so the page reads as an outline. */
export function SectionCard({
  id,
  title,
  action,
  children,
  sx,
  ...rest
}: { id: string; title: string; action?: React.ReactNode; children: React.ReactNode } & Omit<CardProps, "title">) {
  return (
    <Card component="section" aria-labelledby={id} sx={{ p: { xs: 2, sm: 2.5 }, ...sx }} {...rest}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1, mb: 1.5 }}>
        <Typography id={id} variant="kicker" component="h2" color="text.secondary">
          {title}
        </Typography>
        {action}
      </Stack>
      {children}
    </Card>
  )
}
