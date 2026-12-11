import { describe, expect, it } from "vitest";
import {
  FACES,
  PAYOUT_MULTIPLIER,
  RTP,
  WIN_PROBABILITY,
  expectedReturn,
  isFace,
  rollDie,
  settleRoll,
} from "./rules.ts";

describe("isFace", () => {
  it.each([1, 2, 3, 4, 5, 6])("%i é uma face", (n) => {
    expect(isFace(n)).toBe(true);
  });

  it.each([0, 7, -1, 2.5, Number.NaN])("%s não é uma face", (n) => {
    expect(isFace(n)).toBe(false);
  });
});

describe("rollDie", () => {
  it.each([
    [0, 1],
    [0.16, 1],
    [0.17, 2],
    [0.5, 4],
    [0.83, 5],
    [0.84, 6],
    [0.999999, 6],
    [1, 6],
  ])("random %s -> face %i", (r, face) => {
    expect(rollDie(() => r)).toBe(face);
  });

  it("produz só faces válidas e todas aparecem", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 6000; i++) {
      const face = rollDie();
      expect(isFace(face)).toBe(true);
      seen.add(face);
    }
    expect([...seen].sort()).toEqual([...FACES]);
  });
});

describe("fórmula do pagamento", () => {
  it("paga 5,7x a aposta", () => {
    expect(PAYOUT_MULTIPLIER).toBe(5.7);
  });

  it("fica abaixo do jogo justo (6x) e dá um retorno teórico de 95%", () => {
    expect(PAYOUT_MULTIPLIER).toBeLessThan(1 / WIN_PROBABILITY);
    expect(PAYOUT_MULTIPLIER * WIN_PROBABILITY).toBeCloseTo(RTP, 10);
    expect(RTP).toBeCloseTo(0.95, 10);
  });
});

describe("settleRoll", () => {
  it.each(FACES)("acertar no %i com 10 créditos paga 57", (face) => {
    expect(settleRoll(face, face, 10)).toEqual({ won: true, returned: 57 });
  });

  it.each([
    [20, 114],
    [50, 285],
    [100, 570],
    [25, 142],
  ])("acertar com aposta %i paga %i", (stake, returned) => {
    expect(settleRoll(4, 4, stake)).toEqual({ won: true, returned });
  });

  it("acertar no 1 paga o mesmo que acertar no 6", () => {
    expect(settleRoll(1, 1, 50).returned).toBe(settleRoll(6, 6, 50).returned);
  });

  it.each([
    [6, 5],
    [1, 2],
    [3, 4],
  ])("escolher %i e sair %i perde a aposta", (pick, rolled) => {
    expect(settleRoll(pick, rolled, 10)).toEqual({ won: false, returned: 0 });
  });

  it.each([0, 7, 2.5, Number.NaN])("rejeita número escolhido %s", (pick) => {
    expect(() => settleRoll(pick, 3, 10)).toThrow(RangeError);
  });

  it.each([0, 7])("rejeita face sorteada %s", (rolled) => {
    expect(() => settleRoll(3, rolled, 10)).toThrow(RangeError);
  });

  it.each([0, -10, Number.NaN, Number.POSITIVE_INFINITY])("rejeita aposta %s", (stake) => {
    expect(() => settleRoll(3, 3, stake)).toThrow(RangeError);
  });
});

describe("expectedReturn", () => {
  it.each(FACES)("escolher o %i devolve em média 95% do apostado", (face) => {
    expect(expectedReturn(face)).toBeCloseTo(0.95, 10);
  });
});