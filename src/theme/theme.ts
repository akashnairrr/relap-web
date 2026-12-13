"use client"

import { alpha, createTheme } from "@mui/material/styles"

import { bodyFont, displayFont, radius, tokens as t } from "./tokens"

declare module "@mui/material/styles" {
  interface Palette {
    gain: Palette["primary"]
    loss: Palette["primary"]
  }
  interface PaletteOptions {
    gain?: PaletteOptions["primary"]
    loss?: PaletteOptions["primary"]
  }
  interface TypographyVariants {
    display: React.CSSProperties
    kicker: React.CSSProperties
    stat: React.CSSProperties
  }
  interface TypographyVariantsOptions {
    display?: React.CSSProperties
    kicker?: React.CSSProperties
    stat?: React.CSSProperties
  }
}

declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides {
    display: true
    kicker: true
    stat: true
  }
}

declare module "@mui/material/Chip" {
  interface ChipPropsColorOverrides {
    gain: true
    loss: true
  }
}

const heading = { fontFamily: displayFont, fontWeight: 700, lineHeight: 1.02, letterSpacing: "0.005em" }

/** Dark only: the site sits on the logo's near-black, with the logo's yellow for actions and "your call". */
export const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: "dark",
    background: { default: t.bg, paper: t.paper },
    primary: { main: t.brand, contrastText: t.brandInk },
    secondary: { main: "#f2f2f2", contrastText: t.brandInk },
    gain: { main: t.gain, contrastText: t.brandInk },
    loss: { main: t.loss, contrastText: t.brandInk },
    success: { main: t.gain },
    error: { main: t.loss },
    warning: { main: t.brand },
    info: { main: "#7cb7ff" },
    text: { primary: t.text, secondary: t.muted, disabled: t.faint },
    divider: t.line,
    action: { hover: alpha("#ffffff", 0.06), selected: alpha(t.brand, 0.14) },
  },
  shape: { borderRadius: radius.md },
  typography: {
    fontFamily: bodyFont,
    h1: { ...heading, fontSize: "clamp(2.25rem, 7vw, 3.75rem)", fontStyle: "italic", textTransform: "uppercase" },
    h2: { ...heading, fontSize: "clamp(1.75rem, 5vw, 2.5rem)", fontStyle: "italic", textTransform: "uppercase" },
    h3: { ...heading, fontSize: "1.5rem" },
    h4: { ...heading, fontSize: "1.25rem" },
    h5: { ...heading, fontSize: "1.125rem" },
    h6: { fontFamily: bodyFont, fontWeight: 600, fontSize: "1rem", lineHeight: 1.3 },
    display: { ...heading, fontSize: "clamp(3.5rem, 14vw, 5.5rem)", fontStyle: "italic", lineHeight: 0.9 },
    stat: { ...heading, fontSize: "1.75rem", lineHeight: 1 },
    kicker: {
      fontFamily: bodyFont,
      fontWeight: 600,
      fontSize: "0.75rem",
      letterSpacing: "0.12em",
      textTransform: "uppercase",
      lineHeight: 1.4,
    },
    button: { fontWeight: 600, textTransform: "none", letterSpacing: 0, fontSize: "0.95rem" },
    body2: { fontSize: "0.875rem", lineHeight: 1.5 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: t.bg, minHeight: "100dvh" },
        a: { color: "inherit", textDecoration: "none" },
        ":focus-visible": { outline: `3px solid ${t.brand}`, outlineOffset: 2 },
      },
    },
    MuiTypography: {
      defaultProps: { variantMapping: { display: "p", kicker: "p", stat: "p" } },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundImage: "none" } },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: `1px solid ${t.line}`,
          borderRadius: radius.lg,
          background: `linear-gradient(180deg, ${t.raised} 0%, ${t.paper} 100%)`,
        },
      },
    },
    MuiCardActionArea: {
      styleOverrides: { focusHighlight: { backgroundColor: t.brand } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 999, minHeight: 44, paddingInline: 20 },
        sizeSmall: { minHeight: 36, paddingInline: 14 },
        outlined: { borderColor: t.lineStrong },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { minWidth: 44, minHeight: 44 } },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 999 },
        sizeSmall: { height: 26, fontSize: "0.8rem" },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: { backgroundColor: t.bg, borderRadius: 999, padding: 3, gap: 3, flexWrap: "wrap" },
        grouped: { border: 0, borderRadius: "999px !important", margin: 0 },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          minHeight: 40,
          paddingInline: 16,
          color: t.muted,
          "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: t.text, color: t.brandInk },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 44 },
        indicator: { height: 3, borderRadius: 3, backgroundColor: t.brand },
        scrollButtons: { "&.Mui-disabled": { opacity: 0.2 } },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          fontSize: "0.95rem",
          minHeight: 44,
          color: t.muted,
          "&.Mui-selected": { color: t.text },
        },
      },
    },
    MuiSlider: {
      styleOverrides: {
        root: { height: 6 },
        thumb: {
          width: 24,
          height: 24,
          backgroundColor: t.text,
          border: `4px solid ${t.brand}`,
          "&:hover, &.Mui-focusVisible": { boxShadow: `0 0 0 8px ${alpha(t.brand, 0.2)}` },
        },
        rail: { backgroundColor: t.lineStrong, opacity: 1 },
        mark: { width: 4, height: 4, borderRadius: 2, backgroundColor: t.faint },
        markActive: { backgroundColor: t.brandInk },
        valueLabel: { backgroundColor: t.text, color: t.brandInk, fontWeight: 700, borderRadius: 8 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          backgroundColor: t.bg,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: t.lineStrong },
        },
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: "transparent" },
      styleOverrides: {
        root: {
          backgroundColor: alpha(t.bg, 0.78),
          backdropFilter: "saturate(160%) blur(14px)",
          borderBottom: `1px solid ${t.line}`,
        },
      },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 14, alignItems: "flex-start" } },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: t.line, fontVariantNumeric: "tabular-nums", paddingBlock: 8 },
        head: { color: t.muted, fontWeight: 600, fontSize: "0.8rem", backgroundColor: t.paper },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          backgroundColor: "transparent",
          border: `1px solid ${t.line}`,
          borderRadius: `${radius.md}px !important`,
          "&::before": { display: "none" },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: { tooltip: { backgroundColor: t.text, color: t.brandInk, fontSize: "0.8rem", fontWeight: 600 } },
    },
    MuiLinearProgress: {
      styleOverrides: { root: { borderRadius: 4, backgroundColor: t.line } },
    },
  },
})
