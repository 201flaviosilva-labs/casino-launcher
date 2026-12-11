import { describe, expect, it } from "vitest";
import { type BingoCard, FREE, effectiveMarks, missedNumbers, settleCard, toggleMark } from "./rules.ts";

// Cartão fixo: coluna B 1-5, I 16-20, N 31-35 (centro livre), G 46-50, O 61-65.
const CARD: BingoCard = [
  [1, 16, 31, 46, 61],
  [2, 17, 32, 47, 62],
  [3, 18, FREE, 48, 63],
  [4, 19, 34, 49, 64],
  [5, 20, 35, 50, 65],
];
const set = (...n: number[]) => new Set(n);
const TOP_ROW = [1, 16, 31, 46, 61];

describe("toggleMark", () => {
  it("marca um número que já saiu e está no cartão", () => {
    const { marks, error } = toggleMark(set(), CARD, 16, set(16, 70));
    expect(error).toBeUndefined();
    expect([...marks]).toEqual([16]);
  });

  it("desmarca um número já marcado", () => {
    const { marks, error } = toggleMark(set(16, 31), CARD, 16, set(16, 31));
    expect(error).toBeUndefined();
    expect([...marks]).toEqual([31]);
  });

  it("não marca um número que ainda não saiu", () => {
    const before = set(1);
    const { marks, error } = toggleMark(before, CARD, 16, set(1));
    expect(error).toBe("not-drawn");
    expect(marks).toBe(before);
  });

  it("não marca um número que não está no cartão", () => {
    const { marks, error } = toggleMark(set(), CARD, 70, set(70));
    expect(error).toBe("not-on-card");
    expect(marks.size).toBe(0);
  });

  it("a casa livre não se marca nem desmarca", () => {
    const { marks, error } = toggleMark(set(), CARD, FREE, set(1));
    expect(error).toBe("free");
    expect(marks.size).toBe(0);
  });

  it("não altera o conjunto original", () => {
    const before = set(1);
    toggleMark(before, CARD, 16, set(1, 16));
    expect([...before]).toEqual([1]);
  });
});

describe("modo manual: o prémio só conta o que o jogador marcou", () => {
  it("linha completa marcada pelo jogador paga", () => {
    expect(settleCard(CARD, set(...TOP_ROW), 10)).toEqual({ lines: 1, full: false, multiplier: 2, returned: 20 });
  });

  it("um número que saiu mas não foi marcado impede a linha", () => {
    const drawn = set(...TOP_ROW);
    const marks = effectiveMarks(set(1, 16, 31, 46), drawn);
    expect(settleCard(CARD, marks, 10)).toEqual({ lines: 0, full: false, multiplier: 0, returned: 0 });
  });

  it("effectiveMarks ignora marcas de números que não saíram", () => {
    expect([...effectiveMarks(set(1, 16, 99), set(1, 16, 31))].sort((a, b) => a - b)).toEqual([1, 16]);
  });
});

describe("missedNumbers", () => {
  it("lista, por ordem, os números do cartão que saíram e ficaram por marcar", () => {
    expect(missedNumbers(CARD, set(16), set(61, 16, 1, 31))).toEqual([1, 31, 61]);
  });

  it("não inclui números fora do cartão nem a casa livre", () => {
    expect(missedNumbers(CARD, set(), set(70, 71, 72))).toEqual([]);
  });

  it("fica vazio quando o jogador marcou tudo o que saiu", () => {
    expect(missedNumbers(CARD, set(...TOP_ROW), set(...TOP_ROW))).toEqual([]);
  });
});