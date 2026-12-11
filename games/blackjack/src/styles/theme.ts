export const theme = {
  colors: {
    gold: "#e0a800",
    goldInk: "#1b0d00",
    ink: "#f5f1e6",
    red: "#c0392b",
    dark: "#1c1c1c",
    white: "white",
    cardFace: "#fffaf0",
    cardBackA: "#7d1f1f",
    cardBackB: "#a93226",
    feltLight: "#1e8449",
    feltDark: "#0b3d20",
    page: "#0d1f17",
    shade: "rgba(0, 0, 0, 0.35)",
  },
  radius: {
    card: "8px",
    button: "10px",
    panel: "16px",
    pill: "999px",
  },
  shadows: {
    card: "0 2px 6px rgba(0, 0, 0, 0.4)",
  },
  typography: {
    fontFamily: "system-ui, sans-serif",
  },
} as const;

export type ThemeType = typeof theme;