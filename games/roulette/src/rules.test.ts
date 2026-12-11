import { describe, expect, it } from "vitest";
import { type Bet, betKey, betLabel, colorOf, isWinning, payoutOdds, settle, spinWheel } from "./rules.ts";

const OUTSIDE_BETS: Bet[] = [
  { kind: "red" },
  { kind: "black" },
  { kind: "odd" },
  { kind: "even" },
  { kind: "low" },
  { kind: "high" },
  { kind: "dozen", dozen: 1 },
  { kind: "dozen", dozen: 2 },
  { kind: "dozen", dozen: 3 },
];

describe("colorOf", () => {
  it.each([
    [0, "green"],
    [1, "red"],
    [2, "black"],
    [10, "black"],
    [11, "black"],
    [18, "red"],
    [19, "red"],
    [29, "black"],
    [36, "red"],
  ])("%i é %s", (n, color) => {
    expect(colorOf(n)).toBe(color);
  });

  it("tem 18 vermelhos e 18 pretos entre 1 e 36", () => {
    const colors = Array.from({ length: 36 }, (_, i) => colorOf(i + 1));
    expect(colors.filter((c) => c === "red")).toHaveLength(18);
    expect(colors.filter((c) => c === "black")).toHaveLength(18);
  });

  it.each([-1, 37, 1.5, Number.NaN])("rejeita %s", (n) => {
    expect(() => colorOf(n)).toThrow(RangeError);
  });
});

describe("isWinning", () => {
  it("pleno ganha só no próprio número", () => {
    expect(isWinning({ kind: "straight", number: 17 }, 17)).toBe(true);
    expect(isWinning({ kind: "straight", number: 17 }, 18)).toBe(false);
    expect(isWinning({ kind: "straight", number: 0 }, 0)).toBe(true);
  });

  it.each(OUTSIDE_BETS)("o zero faz perder a aposta exterior %o", (bet) => {
    expect(isWinning(bet, 0)).toBe(false);
  });

  it.each([
    [{ kind: "low" }, 1, true],
    [{ kind: "low" }, 18, true],
    [{ kind: "low" }, 19, false],
    [{ kind: "high" }, 18, false],
    [{ kind: "high" }, 19, true],
    [{ kind: "high" }, 36, true],
    [{ kind: "odd" }, 1, true],
    [{ kind: "odd" }, 2, false],
    [{ kind: "even" }, 2, true],
    [{ kind: "even" }, 35, false],
    [{ kind: "red" }, 1, true],
    [{ kind: "red" }, 2, false],
    [{ kind: "black" }, 2, true],
    [{ kind: "black" }, 1, false],
    [{ kind: "dozen", dozen: 1 }, 1, true],
    [{ kind: "dozen", dozen: 1 }, 12, true],
    [{ kind: "dozen", dozen: 1 }, 13, false],
    [{ kind: "dozen", dozen: 2 }, 13, true],
    [{ kind: "dozen", dozen: 2 }, 24, true],
    [{ kind: "dozen", dozen: 2 }, 25, false],
    [{ kind: "dozen", dozen: 3 }, 25, true],
    [{ kind: "dozen", dozen: 3 }, 36, true],
    [{ kind: "dozen", dozen: 3 }, 24, false],
  ] as [Bet, number, boolean][])("%o com %i -> %s", (bet, n, expected) => {
    expect(isWinning(bet, n)).toBe(expected);
  });

  it.each([-1, 37, 2.5])("rejeita número sorteado inválido %s", (n) => {
    expect(() => isWinning({ kind: "red" }, n)).toThrow(RangeError);
  });

  it("rejeita pleno num número inexistente", () => {
    expect(() => isWinning({ kind: "straight", number: 37 }, 5)).toThrow(RangeError);
  });
});

describe("payoutOdds e settle", () => {
  it.each([
    [{ kind: "straight", number: 7 }, 35],
    [{ kind: "dozen", dozen: 2 }, 2],
    [{ kind: "red" }, 1],
    [{ kind: "even" }, 1],
    [{ kind: "high" }, 1],
  ] as [Bet, number][])("%o paga %i:1", (bet, odds) => {
    expect(payoutOdds(bet)).toBe(odds);
  });

  it("devolve aposta + lucro quando ganha", () => {
    expect(settle({ kind: "straight", number: 7 }, 10, 7)).toBe(360);
    expect(settle({ kind: "dozen", dozen: 1 }, 10, 5)).toBe(30);
    expect(settle({ kind: "red" }, 10, 1)).toBe(20);
  });

  it("devolve 0 quando perde", () => {
    expect(settle({ kind: "straight", number: 7 }, 10, 8)).toBe(0);
    expect(settle({ kind: "red" }, 10, 0)).toBe(0);
  });

  it.each([0, -5, Number.NaN, Number.POSITIVE_INFINITY])("rejeita aposta %s", (stake) => {
    expect(() => settle({ kind: "red" }, stake, 1)).toThrow(RangeError);
  });
});

describe("spinWheel", () => {
  it.each([
    [0, 0],
    [0.5, 18],
    [0.999999, 36],
    [1, 36],
  ])("random %s -> %i", (r, n) => {
    expect(spinWheel(() => r)).toBe(n);
  });

  it("produz sempre casas válidas", () => {
    for (let i = 0; i < 1000; i++) {
      const n = spinWheel();
      expect(Number.isInteger(n) && n >= 0 && n <= 36).toBe(true);
    }
  });
});

describe("betKey e betLabel", () => {
  it("distingue apostas diferentes e agrupa iguais", () => {
    expect(betKey({ kind: "straight", number: 3 })).toBe("n:3");
    expect(betKey({ kind: "dozen", dozen: 2 })).toBe("dozen:2");
    expect(betKey({ kind: "red" })).toBe("red");
    expect(betKey({ kind: "straight", number: 3 })).not.toBe(betKey({ kind: "straight", number: 30 }));
  });

  it("dá nomes legíveis", () => {
    expect(betLabel({ kind: "dozen", dozen: 1 })).toBe("1-12");
    expect(betLabel({ kind: "dozen", dozen: 3 })).toBe("25-36");
    expect(betLabel({ kind: "low" })).toBe("1-18");
    expect(betLabel({ kind: "odd" })).toBe("Ímpar");
  });
});