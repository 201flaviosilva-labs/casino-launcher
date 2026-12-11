export const theme = {
  colors: {
    gold: "#e0a800",
    goldInk: "#1b0d00",
    ink: "#f5f1e6",
    white: "white",
    red: "#c0392b",
    black: "#1c1c1c",
    green: "#1e8449",
    feltLight: "#1e8449",
    feltDark: "#0b3d20",
    neutral: "rgba(0, 0, 0, 0.25)",
    cellBorder: "rgba(255, 255, 255, 0.35)",
    chip: "#7d3c98",
    shadow: "rgba(0, 0, 0, 0.5)",
    page: "#0d1f17",
  },
  radius: {
    cell: "6px",
    button: "10px",
    badge: "12px",
    panel: "16px",
    round: "50%",
  },
  typography: {
    fontFamily: "system-ui, sans-serif",
  },
} as const;

export type ThemeType = typeof theme;