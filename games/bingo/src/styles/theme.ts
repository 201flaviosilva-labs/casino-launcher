export const theme = {
  colors: {
    gold: "#e0a800",
    goldInk: "#1b0d00",
    goldSoft: "rgba(224, 168, 0, 0.25)",
    ink: "#f5f1e6",
    bgTop: "#6c3483",
    bgBottom: "#2e1437",
    cardBg: "#fffaf0",
    cardInk: "#1b0d00",
    cardHead: "#6c3483",
    cellBorder: "#d5c9b1",
    cellHover: "#f3e9d2",
    marked: "#c0392b",
    boardCell: "rgba(0, 0, 0, 0.3)",
    action: "#c0392b",
    page: "#0d1f17",
  },
  radius: {
    sm: "4px",
    md: "6px",
    lg: "10px",
    card: "12px",
    xl: "16px",
    pill: "999px",
  },
  shadows: {
    ball: "0 3px 8px rgba(0, 0, 0, 0.5)",
  },
  typography: {
    fontFamily: "system-ui, sans-serif",
  },
} as const;

export type ThemeType = typeof theme;