import { describe, expect, it } from "vitest";
import {
  BALL_COUNT,
  type BingoCard,
  FREE,
  LINES,
  columnLetter,
  completedLines,
  drawBalls,
  generateCard,
  isFullCard,
  prizeMultiplier,
  settleCard,
  shuffle,
} from "./rules.ts";

// Cartão fixo: coluna B 1-5, I 16-20, N 31-35 (centro livre), G 46-50, O 61-65.
const CARD: BingoCard = [
  [1, 16, 31, 46, 61],
  [2, 17, 32, 47, 62],
  [3, 18, FREE, 48, 63],
  [4, 19, 34, 49, 64],
  [5, 20, 35, 50, 65],
];
const ALL_NUMBERS = CARD.flat().filter((n) => n !== FREE);
const set = (...balls: number[]) => new Set(balls);

const seeded = (seed = 42) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};

describe("columnLetter", () => {
  it.each([
    [1, "B"],
    [15, "B"],
    [16, "I"],
    [30, "I"],
    [31, "N"],
    [45, "N"],
    [46, "G"],
    [60, "G"],
    [61, "O"],
    [75, "O"],
  ])("%i -> %s", (ball, letter) => {
    expect(columnLetter(ball)).toBe(letter);
  });

  it.each([0, 76, -1, 2.5, Number.NaN])("rejeita %s", (ball) => {
    expect(() => columnLetter(ball)).toThrow(RangeError);
  });
});

describe("generateCard", () => {
  it.each([1, 2, 3, 4, 5])("cartão gerado com semente %i é válido", (seed) => {
    const card = generateCard(seeded(seed));
    expect(card).toHaveLength(5);
    expect(card.every((row) => row.length === 5)).toBe(true);
    expect(card[2][2]).toBe(FREE);
    for (let col = 0; col < 5; col++) {
      const values = card.map((row) => row[col]).filter((n) => n !== FREE);
      expect(values).toHaveLength(col === 2 ? 4 : 5);
      expect(new Set(values).size).toBe(values.length);
      expect(values.every((n) => n >= col * 15 + 1 && n <= col * 15 + 15)).toBe(true);
    }
    expect(new Set(card.flat().filter((n) => n !== FREE)).size).toBe(24);
  });

  it("é determinístico para o mesmo gerador", () => {
    expect(generateCard(seeded(7))).toEqual(generateCard(seeded(7)));
  });
});

describe("drawBalls", () => {
  it("devolve bolas distintas entre 1 e 75", () => {
    const balls = drawBalls(40, seeded());
    expect(balls).toHaveLength(40);
    expect(new Set(balls).size).toBe(40);
    expect(balls.every((b) => Number.isInteger(b) && b >= 1 && b <= BALL_COUNT)).toBe(true);
  });

  it("aceita 0 e 75 bolas", () => {
    expect(drawBalls(0)).toEqual([]);
    expect(drawBalls(75).slice().sort((a, b) => a - b)).toEqual(Array.from({ length: 75 }, (_, i) => i + 1));
  });

  it.each([-1, 76, 1.5, Number.NaN])("rejeita %s bolas", (count) => {
    expect(() => drawBalls(count)).toThrow(RangeError);
  });

  it("não perde bolas se o gerador devolver 1", () => {
    expect(new Set(shuffle([1, 2, 3, 4, 5], () => 1)).size).toBe(5);
  });
});

describe("linhas e cartão cheio", () => {
  it("há 12 linhas possíveis", () => {
    expect(LINES).toHaveLength(12);
  });

  it.each([
    ["nenhuma bola", [], 0],
    ["linha de cima", [1, 16, 31, 46, 61], 1],
    ["coluna B", [1, 2, 3, 4, 5], 1],
    ["linha do meio usa a casa livre", [3, 18, 48, 63], 1],
    ["coluna N usa a casa livre", [31, 32, 34, 35], 1],
    ["diagonal principal usa a casa livre", [1, 17, 49, 65], 1],
    ["diagonal secundária usa a casa livre", [61, 47, 19, 5], 1],
    ["linha de cima e coluna B", [1, 16, 31, 46, 61, 2, 3, 4, 5], 2],
    ["quatro de cinco não chegam", [1, 16, 31, 46], 0],
  ] as [string, number[], number][])("%s -> %i linhas", (_name, balls, lines) => {
    expect(completedLines(CARD, set(...balls))).toBe(lines);
  });

  it("cartão cheio completa as 12 linhas", () => {
    const drawn = set(...ALL_NUMBERS);
    expect(isFullCard(CARD, drawn)).toBe(true);
    expect(completedLines(CARD, drawn)).toBe(12);
  });

  it("falta um número -> não está cheio", () => {
    const drawn = set(...ALL_NUMBERS.slice(1));
    expect(isFullCard(CARD, drawn)).toBe(false);
  });

  it("bolas que não estão no cartão não contam", () => {
    expect(completedLines(CARD, set(6, 7, 8, 9, 10, 70, 71))).toBe(0);
  });
});

describe("prémios", () => {
  it.each([
    [0, false, 0],
    [1, false, 2],
    [2, false, 5],
    [3, false, 20],
    [7, false, 20],
    [12, true, 500],
  ])("%i linhas, cheio %s -> %ix", (lines, full, multiplier) => {
    expect(prizeMultiplier(lines, full)).toBe(multiplier);
  });

  it("settleCard devolve preço x multiplicador", () => {
    expect(settleCard(CARD, set(1, 16, 31, 46, 61), 10)).toEqual({ lines: 1, full: false, multiplier: 2, returned: 20 });
    expect(settleCard(CARD, set(1, 16, 31, 46, 61, 2, 3, 4, 5), 20)).toEqual({ lines: 2, full: false, multiplier: 5, returned: 100 });
    expect(settleCard(CARD, set(...ALL_NUMBERS), 10)).toEqual({ lines: 12, full: true, multiplier: 500, returned: 5000 });
    expect(settleCard(CARD, set(), 50)).toEqual({ lines: 0, full: false, multiplier: 0, returned: 0 });
  });

  it.each([0, -10, Number.NaN, Number.POSITIVE_INFINITY])("rejeita preço %s", (price) => {
    expect(() => settleCard(CARD, set(), price)).toThrow(RangeError);
  });
});