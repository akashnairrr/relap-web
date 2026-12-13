import AppBar from "@mui/material/AppBar"
import Container from "@mui/material/Container"
import Toolbar from "@mui/material/Toolbar"

/** The sticky top bar: frosted glass over the page, full width, content kept to the page column. */
export function AppHeader({ children }: { children: React.ReactNode }) {
  return (
    <AppBar position="sticky">
      <Container maxWidth="lg" disableGutters>
        <Toolbar sx={{ gap: 1, minHeight: { xs: 60, sm: 64 }, px: { xs: 1.5, sm: 2 } }}>{children}</Toolbar>
      </Container>
    </AppBar>
  )
}
