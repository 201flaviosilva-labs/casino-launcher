export type Color = "green" | "red" | "black";

export type Bet =
  | { kind: "straight"; number: number }
  | { kind: "red" }
  | { kind: "black" }
  | { kind: "odd" }
  | { kind: "even" }
  | { kind: "low" }
  | { kind: "high" }
  | { kind: "dozen"; dozen: 1 | 2 | 3 };

/** Roleta europeia: casas 0 a 36. */
export const WHEEL_SIZE = 37;

const RED_NUMBERS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

function assertPocket(n: number): void {
  if (!Number.isInteger(n) || n < 0 || n >= WHEEL_SIZE) {
    throw new RangeError(`Número fora da roleta: ${n}`);
  }
}

export function colorOf(n: number): Color {
  assertPocket(n);
  if (n === 0) return "green";
  return RED_NUMBERS.has(n) ? "red" : "black";
}

/** Indica se a aposta ganha com o número sorteado. O zero só paga o pleno no 0. */
export function isWinning(bet: Bet, n: number): boolean {
  assertPocket(n);
  if (bet.kind === "straight") {
    assertPocket(bet.number);
    return bet.number === n;
  }
  if (n === 0) return false;
  switch (bet.kind) {
    case "red":
      return colorOf(n) === "red";
    case "black":
      return colorOf(n) === "black";
    case "odd":
      return n % 2 === 1;
    case "even":
      return n % 2 === 0;
    case "low":
      return n <= 18;
    case "high":
      return n >= 19;
    case "dozen":
      return n > (bet.dozen - 1) * 12 && n <= bet.dozen * 12;
  }
}

/** Lucro por unidade apostada: pleno 35:1, dúzia 2:1, apostas simples 1:1. */
export function payoutOdds(bet: Bet): number {
  switch (bet.kind) {
    case "straight":
      return 35;
    case "dozen":
      return 2;
    default:
      return 1;
  }
}

/** Total devolvido ao jogador (aposta + lucro), ou 0 se perder. */
export function settle(bet: Bet, stake: number, n: number): number {
  if (!Number.isFinite(stake) || stake <= 0) {
    throw new RangeError(`Aposta inválida: ${stake}`);
  }
  return isWinning(bet, n) ? stake * (payoutOdds(bet) + 1) : 0;
}

/** Sorteia uma casa de 0 a 36. `random` deve devolver um valor em [0, 1). */
export function spinWheel(random: () => number = Math.random): number {
  return Math.min(WHEEL_SIZE - 1, Math.floor(random() * WHEEL_SIZE));
}

/** Chave estável de uma aposta, para agrupar fichas na mesma casa. */
export function betKey(bet: Bet): string {
  switch (bet.kind) {
    case "straight":
      return `n:${bet.number}`;
    case "dozen":
      return `dozen:${bet.dozen}`;
    default:
      return bet.kind;
  }
}

export function betLabel(bet: Bet): string {
  switch (bet.kind) {
    case "straight":
      return String(bet.number);
    case "red":
      return "Vermelho";
    case "black":
      return "Preto";
    case "odd":
      return "Ímpar";
    case "even":
      return "Par";
    case "low":
      return "1-18";
    case "high":
      return "19-36";
    case "dozen":
      return `${(bet.dozen - 1) * 12 + 1}-${bet.dozen * 12}`;
  }
}