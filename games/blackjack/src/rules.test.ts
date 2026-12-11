import { describe, expect, it } from "vitest";
import {
  type Card,
  type Rank,
  RANKS,
  SUITS,
  createShoe,
  dealerShouldHit,
  handValue,
  isBlackjack,
  isBust,
  playDealer,
  settleHand,
  shuffle,
} from "./rules.ts";

const hand = (...ranks: Rank[]): Card[] => ranks.map((rank) => ({ rank, suit: "♠" }));
const queue = (...ranks: Rank[]) => {
  const cards = hand(...ranks);
  return { draw: () => cards.shift()!, remaining: () => cards.length };
};

describe("handValue", () => {
  it.each([
    [["A", "K"], 21, true],
    [["A", "A"], 12, true],
    [["A", "A", "9"], 21, true],
    [["A", "A", "A", "A"], 14, true],
    [["A", "5"], 16, true],
    [["A", "5", "10"], 16, false],
    [["A", "6", "10"], 17, false],
    [["10", "K", "5"], 25, false],
    [["J", "Q"], 20, false],
    [["2", "3", "4"], 9, false],
    [[], 0, false],
  ] as [Rank[], number, boolean][])("%j -> %i (soft %s)", (ranks, total, soft) => {
    expect(handValue(hand(...ranks))).toEqual({ total, soft });
  });
});

describe("isBlackjack e isBust", () => {
  it.each([
    [["A", "K"], true],
    [["K", "A"], true],
    [["A", "10"], true],
    [["A", "5", "5"], false],
    [["10", "J"], false],
    [["A", "A"], false],
  ] as [Rank[], boolean][])("isBlackjack %j -> %s", (ranks, expected) => {
    expect(isBlackjack(hand(...ranks))).toBe(expected);
  });

  it.each([
    [["10", "K", "2"], true],
    [["10", "K", "A"], false],
    [["A", "A", "K", "K"], true],
  ] as [Rank[], boolean][])("isBust %j -> %s", (ranks, expected) => {
    expect(isBust(hand(...ranks))).toBe(expected);
  });
});

describe("dealer", () => {
  it.each([
    [["10", "6"], true],
    [["10", "7"], false],
    [["A", "6"], false],
    [["A", "5"], true],
    [["A", "A", "4"], true],
    [["10", "8"], false],
  ] as [Rank[], boolean][])("dealerShouldHit %j -> %s", (ranks, expected) => {
    expect(dealerShouldHit(hand(...ranks))).toBe(expected);
  });

  it("pede até chegar a 17 ou mais", () => {
    const shoe = queue("3", "2", "9");
    const result = playDealer(hand("10", "2"), shoe.draw);
    expect(handValue(result).total).toBe(17);
    expect(result).toHaveLength(4);
    expect(shoe.remaining()).toBe(1);
  });

  it("pára quando rebenta", () => {
    const result = playDealer(hand("10", "6"), queue("K").draw);
    expect(handValue(result).total).toBe(26);
  });

  it("não pede com 17 e não altera a mão original", () => {
    const original = hand("10", "7");
    const shoe = queue("5");
    const result = playDealer(original, shoe.draw);
    expect(result).toHaveLength(2);
    expect(original).toHaveLength(2);
    expect(shoe.remaining()).toBe(1);
  });
});

describe("settleHand", () => {
  it.each([
    ["blackjack do jogador paga 3:2", ["A", "K"], ["10", "9"], "blackjack", 25],
    ["dois blackjacks empatam", ["A", "K"], ["A", "Q"], "push", 10],
    ["blackjack bate 21 com três cartas", ["A", "K"], ["7", "7", "7"], "blackjack", 25],
    ["21 com três cartas perde para blackjack", ["7", "7", "7"], ["A", "K"], "lose", 0],
    ["jogador rebentado perde mesmo com dealer rebentado", ["10", "K", "5"], ["10", "6", "K"], "lose", 0],
    ["dealer rebentado paga 1:1", ["10", "8"], ["10", "6", "K"], "win", 20],
    ["total maior ganha", ["10", "9"], ["10", "8"], "win", 20],
    ["totais iguais empatam", ["10", "8"], ["10", "8"], "push", 10],
    ["total menor perde", ["10", "7"], ["10", "8"], "lose", 0],
  ] as [string, Rank[], Rank[], string, number][])("%s", (_name, player, dealer, outcome, returned) => {
    expect(settleHand(hand(...player), hand(...dealer), 10)).toEqual({ outcome, returned });
  });

  it.each([0, -10, Number.NaN, Number.POSITIVE_INFINITY])("rejeita aposta %s", (stake) => {
    expect(() => settleHand(hand("10", "9"), hand("10", "8"), stake)).toThrow(RangeError);
  });
});

describe("createShoe e shuffle", () => {
  it("cria 52 cartas por baralho", () => {
    expect(createShoe(1)).toHaveLength(52);
    expect(createShoe(6)).toHaveLength(312);
  });

  it("tem cada carta uma vez por baralho", () => {
    const shoe = createShoe(6);
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        expect(shoe.filter((c) => c.rank === rank && c.suit === suit)).toHaveLength(6);
      }
    }
  });

  it.each([0, -1, 1.5])("rejeita %s baralhos", (decks) => {
    expect(() => createShoe(decks)).toThrow(RangeError);
  });

  const key = (c: Card) => c.rank + c.suit;
  const sorted = (cards: Card[]) => cards.map(key).sort();

  it("mantém as mesmas cartas e não altera o original", () => {
    const original = createShoe(1);
    const before = original.map(key);
    const shuffled = shuffle(original);
    expect(sorted(shuffled)).toEqual(sorted(original));
    expect(original.map(key)).toEqual(before);
  });

  it("é determinístico para o mesmo gerador", () => {
    const seeded = () => {
      let s = 42;
      return () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647;
      };
    };
    expect(shuffle(createShoe(1), seeded()).map(key)).toEqual(shuffle(createShoe(1), seeded()).map(key));
    expect(shuffle(createShoe(1), seeded()).map(key)).not.toEqual(createShoe(1).map(key));
  });

  it("não perde cartas se o gerador devolver 1", () => {
    const shuffled = shuffle(createShoe(1), () => 1);
    expect(shuffled.every((c) => c !== undefined)).toBe(true);
    expect(sorted(shuffled)).toEqual(sorted(createShoe(1)));
  });
});