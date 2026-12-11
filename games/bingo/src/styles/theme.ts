export const theme = {
  colors: {
    gold: "#e0a800",
    goldInk: "#1b0d00",
    ink: "#f5f1e6",
    feltTop: "#6c3483",
    feltBottom: "#2e1437",
    purple: "#6c3483",
    red: "#c0392b",
    white: "white",
    paper: "#fffaf0",
    paperBorder: "#d5c9b1",
    paperInk: "#1b0d00",
    board: "rgba(0, 0, 0, 0.3)",
    page: "#0d1f17",
  },
  radius: {
    xs: "4px",
    sm: "6px",
    md: "10px",
    lg: "12px",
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