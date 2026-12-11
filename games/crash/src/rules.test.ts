import { describe, expect, it } from "vitest";
import {
  MAX_MULTIPLIER,
  RTP,
  expectedReturn,
  generateCrashPoint,
  multiplierAt,
  parseTarget,
  settleRound,
  survivalProbability,
  timeToReach,
} from "./rules.ts";

const seeded = (seed = 42) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};

describe("generateCrashPoint", () => {
  it.each([
    [0, 1],
    [0.0625, 1.03],
    [0.5, 1.94],
    [0.75, 3.88],
    [0.875, 7.76],
    [0.9990234375, 993.28],
    [0.999999, MAX_MULTIPLIER],
  ])("U = %s -> rebenta em %sx", (u, expected) => {
    expect(generateCrashPoint(() => u)).toBe(expected);
  });

  it("fica sempre entre 1,00x e 1000x, com duas casas decimais", () => {
    const rng = seeded(7);
    for (let i = 0; i < 10000; i++) {
      const m = generateCrashPoint(rng);
      expect(m).toBeGreaterThanOrEqual(1);
      expect(m).toBeLessThanOrEqual(MAX_MULTIPLIER);
      expect(Math.abs(m * 100 - Math.round(m * 100))).toBeLessThan(1e-6);
    }
  });

  it.each([1.01, 2, 5, 10])("a frequência de chegar a %sx bate com 0,97 / m", (m) => {
    const rng = seeded(123);
    const samples = 200_000;
    let reached = 0;
    for (let i = 0; i < samples; i++) if (generateCrashPoint(rng) >= m) reached++;
    expect(Math.abs(reached / samples - RTP / m)).toBeLessThan(0.005);
  });
});

describe("survivalProbability e expectedReturn", () => {
  it.each([
    [1, 1],
    [0.5, 1],
    [2, 0.485],
    [10, 0.097],
    [1.01, 0.97 / 1.01],
  ])("P(chegar a %sx) = %s", (m, p) => {
    expect(survivalProbability(m)).toBeCloseTo(p, 10);
  });

  it.each([1.01, 1.5, 2, 10, 100])("retirar sempre em %sx devolve em média 97%", (target) => {
    expect(expectedReturn(target)).toBeCloseTo(0.97, 10);
  });
});

describe("curva do multiplicador", () => {
  it("começa em 1,00x", () => {
    expect(multiplierAt(0)).toBe(1);
  });

  it("nunca diminui", () => {
    let previous = 1;
    for (let t = 0; t <= 60_000; t += 100) {
      const m = multiplierAt(t);
      expect(m).toBeGreaterThanOrEqual(previous);
      previous = m;
    }
  });

  it.each([1.5, 2, 10])("timeToReach(%s) é o instante em que a curva chega lá", (m) => {
    expect(multiplierAt(timeToReach(m) + 1)).toBeGreaterThanOrEqual(m);
    expect(multiplierAt(timeToReach(m) - 50)).toBeLessThan(m);
  });

  it("timeToReach(1) é 0", () => {
    expect(timeToReach(1)).toBe(0);
  });
});

describe("settleRound", () => {
  it.each([
    [10, 2, 2.5, 20],
    [10, 1.5, 1.5, 15],
    [10, 1.37, 5, 13],
    [100, 1.37, 5, 137],
    [50, 10, 10.01, 500],
  ])("aposta %i retirada em %sx com rebentamento em %sx paga %i", (stake, cashOut, crash, returned) => {
    expect(settleRound(stake, cashOut, crash)).toEqual({ won: true, returned });
  });

  it.each([
    [10, 2, 1.99],
    [10, null, 50],
    [10, 1.01, 1],
  ] as [number, number | null, number][])("aposta %i, retirada %s, rebentamento %sx perde", (stake, cashOut, crash) => {
    expect(settleRound(stake, cashOut, crash)).toEqual({ won: false, returned: 0 });
  });

  it.each([0, -10, Number.NaN, Number.POSITIVE_INFINITY])("rejeita aposta %s", (stake) => {
    expect(() => settleRound(stake, 2, 3)).toThrow(RangeError);
  });

  it.each([1, 0.5, 1001, Number.NaN])("rejeita retirada em %s", (cashOut) => {
    expect(() => settleRound(10, cashOut, 3)).toThrow(RangeError);
  });

  it.each([0.99, Number.NaN])("rejeita ponto de rebentamento %s", (crash) => {
    expect(() => settleRound(10, 2, crash)).toThrow(RangeError);
  });
});

describe("parseTarget", () => {
  it.each([
    ["2", 2],
    ["2,50", 2.5],
    ["1.234", 1.23],
    ["1", null],
    ["abc", null],
    ["", null],
    ["5000", null],
  ] as [string, number | null][])("%j -> %s", (text, expected) => {
    expect(parseTarget(text)).toBe(expected);
  });
});