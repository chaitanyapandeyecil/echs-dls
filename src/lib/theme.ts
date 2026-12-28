import { createTheme } from "@mui/material/styles";

export const SERIF = '"Source Serif 4", Georgia, serif';
const SANS = '"Figtree", system-ui, sans-serif';

/** The design tokens of the help center (warm paper, ink and a coral accent). */
export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: "#1a1a18", contrastText: "#faf9f5" },
        secondary: { main: "#d97757" },
        background: { default: "#faf9f5", paper: "#ffffff" },
        text: { primary: "#1a1a18", secondary: "#5e5d59" },
        divider: "#e3e1d9",
      },
    },
    dark: {
      palette: {
        primary: { main: "#f0eee6", contrastText: "#1f1e1d" },
        secondary: { main: "#d97757" },
        background: { default: "#1f1e1d", paper: "#2a2927" },
        text: { primary: "#f0eee6", secondary: "#b5b3aa" },
        divider: "#3d3c38",
      },
    },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: SANS,
    h1: {
      fontFamily: SERIF,
      fontWeight: 700,
      fontSize: "clamp(2rem, 4.5vw, 2.75rem)",
      lineHeight: 1.15,
      letterSpacing: "-0.01em",
    },
    h2: { fontFamily: SERIF, fontWeight: 700, fontSize: "1.5rem", lineHeight: 1.3 },
    h3: { fontFamily: SERIF, fontWeight: 700, fontSize: "1.15rem", lineHeight: 1.35 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
  },
});
