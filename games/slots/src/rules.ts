export const SYMBOLS = ["7", "BAR", "♦", "♥", "♣", "♠"] as const;
export type SlotSymbol = (typeof SYMBOLS)[number];

export const BETS = [10, 25, 50, 100] as const;

export function randomSymbol(): SlotSymbol {
  return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]!;
}

/** Prémio de uma jogada: três "7" = 50x, três iguais = 10x, dois iguais = 2x. */
export function evaluateSpin(reels: readonly SlotSymbol[], bet: number): number {
  const [a, b, c] = reels;
  if (a === b && b === c) return a === "7" ? bet * 50 : bet * 10;
  if (a === b || b === c || a === c) return bet * 2;
  return 0;
}