import { createTheme } from "@mui/material/styles"

/**
 * ReLap's colours and type as a Material UI theme. The look itself comes from globals.css, which ranks above
 * Material UI's own styles, so this only matters for parts that draw themselves (menus, popovers, dialogs).
 */
export const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#36c2b4", contrastText: "#03201c" },
    secondary: { main: "#ff7a59" },
    success: { main: "#5fd39a" },
    error: { main: "#ff7b78" },
    warning: { main: "#ffc906" },
    background: { default: "#0e1116", paper: "#161b22" },
    text: { primary: "#e6e8eb", secondary: "#a3acb6" },
    divider: "#2a313c",
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'var(--font-body), system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    button: { textTransform: "none" },
  },
  components: {
    // The hand-written styles give buttons their own pressed and focus looks, so no ripple on top.
    MuiButtonBase: { defaultProps: { disableRipple: true } },
  },
})
