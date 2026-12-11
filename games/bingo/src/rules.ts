/** Cartão 5x5 por linhas: card[linha][coluna]. O centro (2,2) é a casa livre, com valor FREE. */
export type BingoCard = number[][];

export interface CardResult {
  lines: number;
  full: boolean;
  multiplier: number;
  returned: number;
}

export const BALL_COUNT = 75;
export const CARD_SIZE = 5;
export const FREE = 0;
export const LETTERS = ["B", "I", "N", "G", "O"] as const;

const CENTER = 2;
const NUMBERS_PER_COLUMN = 15;

/** Fisher-Yates; devolve uma cópia baralhada. `random` deve devolver valores em [0, 1). */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

/** Letra da coluna de uma bola: B 1-15, I 16-30, N 31-45, G 46-60, O 61-75. */
export function columnLetter(ball: number): (typeof LETTERS)[number] {
  if (!Number.isInteger(ball) || ball < 1 || ball > BALL_COUNT) {
    throw new RangeError(`Bola inválida: ${ball}`);
  }
  return LETTERS[Math.floor((ball - 1) / NUMBERS_PER_COLUMN)];
}

/** Gera um cartão: cada coluna tem 5 números distintos do seu intervalo; o centro é livre. */
export function generateCard(random: () => number = Math.random): BingoCard {
  const columns = LETTERS.map((_, col) => {
    const from = col * NUMBERS_PER_COLUMN + 1;
    const picked = shuffle(range(from, from + NUMBERS_PER_COLUMN - 1), random).slice(0, CARD_SIZE);
    return picked.sort((a, b) => a - b);
  });
  columns[CENTER][CENTER] = FREE;
  return range(0, CARD_SIZE - 1).map((row) => columns.map((column) => column[row]));
}

/** Sorteia `count` bolas distintas de 1 a 75, pela ordem em que saem. */
export function drawBalls(count: number, random: () => number = Math.random): number[] {
  if (!Number.isInteger(count) || count < 0 || count > BALL_COUNT) {
    throw new RangeError(`Número de bolas inválido: ${count}`);
  }
  return shuffle(range(1, BALL_COUNT), random).slice(0, count);
}

export function isMarked(value: number, drawn: ReadonlySet<number>): boolean {
  return value === FREE || drawn.has(value);
}

/** As 12 linhas do cartão: 5 horizontais, 5 verticais e 2 diagonais, como coordenadas [linha, coluna]. */
export const LINES: readonly (readonly [number, number])[][] = [
  ...range(0, 4).map((r) => range(0, 4).map((c) => [r, c] as const)),
  ...range(0, 4).map((c) => range(0, 4).map((r) => [r, c] as const)),
  range(0, 4).map((i) => [i, i] as const),
  range(0, 4).map((i) => [i, 4 - i] as const),
];

export function completedLines(card: BingoCard, drawn: ReadonlySet<number>): number {
  return LINES.filter((line) => line.every(([r, c]) => isMarked(card[r][c], drawn))).length;
}

export function isFullCard(card: BingoCard, drawn: ReadonlySet<number>): boolean {
  return card.every((row) => row.every((value) => isMarked(value, drawn)));
}

/** Multiplicador do prémio de um cartão: cheio 500x, 3+ linhas 20x, 2 linhas 5x, 1 linha 2x. */
export function prizeMultiplier(lines: number, full: boolean): number {
  if (full) return 500;
  if (lines >= 3) return 20;
  if (lines === 2) return 5;
  if (lines === 1) return 2;
  return 0;
}

/** Resultado de um cartão no fim da ronda. `returned` é o total devolvido (preço x multiplicador). */
export function settleCard(card: BingoCard, drawn: ReadonlySet<number>, price: number): CardResult {
  if (!Number.isFinite(price) || price <= 0) {
    throw new RangeError(`Preço de cartão inválido: ${price}`);
  }
  const lines = completedLines(card, drawn);
  const full = isFullCard(card, drawn);
  const multiplier = prizeMultiplier(lines, full);
  return { lines, full, multiplier, returned: price * multiplier };
}

export type MarkError = "free" | "not-on-card" | "not-drawn";

/** Indica se o número existe no cartão (a casa livre não conta). */
export function cardHas(card: BingoCard, value: number): boolean {
  return value !== FREE && card.some((row) => row.includes(value));
}

/**
 * Modo manual: o jogador clica num número do cartão.
 * Marca se o número já saiu; se já estava marcado, desmarca.
 * Nunca altera o conjunto recebido; em caso de erro devolve-o tal como estava.
 */
export function toggleMark(
  marks: ReadonlySet<number>,
  card: BingoCard,
  value: number,
  drawn: ReadonlySet<number>,
): { marks: ReadonlySet<number>; error?: MarkError } {
  if (value === FREE) return { marks, error: "free" };
  if (!cardHas(card, value)) return { marks, error: "not-on-card" };
  const next = new Set(marks);
  if (next.has(value)) {
    next.delete(value);
    return { marks: next };
  }
  if (!drawn.has(value)) return { marks, error: "not-drawn" };
  next.add(value);
  return { marks: next };
}

/** Marcas que contam para o prémio: só as de números que saíram de facto. */
export function effectiveMarks(marks: ReadonlySet<number>, drawn: ReadonlySet<number>): Set<number> {
  return new Set([...marks].filter((n) => drawn.has(n)));
}

/** Números do cartão que saíram mas o jogador não marcou, por ordem crescente. */
export function missedNumbers(card: BingoCard, marks: ReadonlySet<number>, drawn: ReadonlySet<number>): number[] {
  return card
    .flat()
    .filter((n) => n !== FREE && drawn.has(n) && !marks.has(n))
    .sort((a, b) => a - b);
}