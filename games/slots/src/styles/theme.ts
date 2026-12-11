export const theme = {
  colors: {
    gold: "#e0a800",
    ink: "#f5f1e6",
    darkInk: "#1b0d00",
    reelFace: "#fffaf0",
    spin: "#c0392b",
    spinInk: "white",
    cabinetTop: "#3b1d00",
    cabinetBottom: "#1b0d00",
    pageBackground: "#0d1f17",
  },
  radius: {
    md: "10px",
    lg: "12px",
    xl: "16px",
    pill: "999px",
  },
  shadows: {
    reel: "inset 0 -6px 0 rgba(0, 0, 0, 0.15)",
  },
  typography: {
    fontFamily: "system-ui, sans-serif",
  },
} as const;

export type ThemeType = typeof theme;