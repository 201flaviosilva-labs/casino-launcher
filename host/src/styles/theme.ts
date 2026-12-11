export const theme = {
  colors: {
    gold: "#e0a800",
    goldInk: "#1b1300",
    ink: "#f5f1e6",
    inkMuted: "rgba(245, 241, 230, 0.75)",
    line: "rgba(245, 241, 230, 0.4)",
    dashed: "rgba(245, 241, 230, 0.35)",
    panel: "rgba(0, 0, 0, 0.35)",
    headerLine: "rgba(224, 168, 0, 0.4)",
    background: "radial-gradient(circle at top, #1f4d3a 0%, #0d1f17 60%, #07120d 100%)",
    cardInk: "#111",
  },
  radius: {
    sm: "6px",
    md: "8px",
    lg: "10px",
    xl: "14px",
    pill: "999px",
  },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  },
} as const;

export type ThemeType = typeof theme;