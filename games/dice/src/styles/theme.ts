export const theme = {
  colors: {
    gold: "#e0a800",
    goldSoft: "rgba(224, 168, 0, 0.18)",
    goldInk: "#1b0d00",
    ink: "#f5f1e6",
    feltTop: "#1f618d",
    feltBottom: "#0b2a3d",
    red: "#c0392b",
    dieFace: "#fffaf0",
    pip: "#1b0d00",
    panel: "rgba(0, 0, 0, 0.3)",
    line: "rgba(255, 255, 255, 0.25)",
    win: "#7dcea0",
    lose: "#f1948a",
    page: "#0d1f17",
  },
  radius: {
    md: "10px",
    lg: "16px",
    pill: "999px",
  },
  shadows: {
    die: "0 6px 14px rgba(0, 0, 0, 0.45), inset 0 -6px 0 rgba(0, 0, 0, 0.12)",
  },
  typography: {
    fontFamily: "system-ui, sans-serif",
  },
} as const;

export type ThemeType = typeof theme;