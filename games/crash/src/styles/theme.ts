export const theme = {
  colors: {
    gold: "#e0a800",
    goldInk: "#1b0d00",
    ink: "#f5f1e6",
    bgTop: "#1b2a44",
    bgBottom: "#070d18",
    screen: "rgba(0, 0, 0, 0.35)",
    grid: "rgba(255, 255, 255, 0.08)",
    line: "rgba(255, 255, 255, 0.25)",
    win: "#2ecc71",
    winSoft: "rgba(46, 204, 113, 0.18)",
    lose: "#e74c3c",
    loseSoft: "rgba(231, 76, 60, 0.18)",
    neutralSoft: "rgba(224, 168, 0, 0.18)",
    inputBg: "rgba(0, 0, 0, 0.35)",
    page: "#0d1f17",
  },
  radius: {
    md: "10px",
    lg: "16px",
    pill: "999px",
  },
  typography: {
    fontFamily: "system-ui, sans-serif",
    mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
  },
} as const;

export type ThemeType = typeof theme;