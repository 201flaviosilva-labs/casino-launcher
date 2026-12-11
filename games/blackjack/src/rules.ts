export type Suit = "♠" | "♥" | "♦" | "♣";
export type Rank = "A" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K";

export interface Card {
  rank: Rank;
  suit: Suit;
}

export interface HandValue {
  total: number;
  /** true quando há um Ás a contar como 11. */
  soft: boolean;
}

export type Outcome = "blackjack" | "win" | "push" | "lose";

export const SUITS: readonly Suit[] = ["♠", "♥", "♦", "♣"];
export const RANKS: readonly Rank[] = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

/** Cria um sapato com `decks` baralhos completos, por ordem. */
export function createShoe(decks = 6): Card[] {
  if (!Number.isInteger(decks) || decks < 1) {
    throw new RangeError(`Número de baralhos inválido: ${decks}`);
  }
  const cards: Card[] = [];
  for (let d = 0; d < decks; d++) {
    for (const suit of SUITS) {
      for (const rank of RANKS) cards.push({ rank, suit });
    }
  }
  return cards;
}

/** Fisher-Yates; devolve uma cópia baralhada. `random` deve devolver valores em [0, 1). */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function rankValue(rank: Rank): number {
  if (rank === "A") return 11;
  if (rank === "J" || rank === "Q" || rank === "K") return 10;
  return Number(rank);
}

/** Valor da mão: cada Ás conta 11 até a mão passar de 21, e depois conta 1. */
export function handValue(cards: readonly Card[]): HandValue {
  let total = 0;
  let acesAsEleven = 0;
  for (const card of cards) {
    total += rankValue(card.rank);
    if (card.rank === "A") acesAsEleven++;
  }
  while (total > 21 && acesAsEleven > 0) {
    total -= 10;
    acesAsEleven--;
  }
  return { total, soft: acesAsEleven > 0 };
}

/** Blackjack natural: 21 com as duas primeiras cartas. */
export function isBlackjack(cards: readonly Card[]): boolean {
  return cards.length === 2 && handValue(cards).total === 21;
}

export function isBust(cards: readonly Card[]): boolean {
  return handValue(cards).total > 21;
}

/** O dealer pede até 17 e fica em qualquer 17, incluindo o soft 17. */
export function dealerShouldHit(cards: readonly Card[]): boolean {
  return handValue(cards).total < 17;
}

/** Joga a mão do dealer até ficar ou rebentar. Não altera a mão recebida. */
export function playDealer(cards: readonly Card[], draw: () => Card): Card[] {
  const hand = [...cards];
  while (dealerShouldHit(hand)) hand.push(draw());
  return hand;
}

/**
 * Resultado de uma mão e total devolvido ao jogador (aposta + lucro).
 * Blackjack paga 3:2, vitória 1:1, empate devolve a aposta.
 * Se o jogador rebentar, perde mesmo que o dealer também rebente.
 */
export function settleHand(
  player: readonly Card[],
  dealer: readonly Card[],
  stake: number,
): { outcome: Outcome; returned: number } {
  if (!Number.isFinite(stake) || stake <= 0) {
    throw new RangeError(`Aposta inválida: ${stake}`);
  }
  const playerBlackjack = isBlackjack(player);
  const dealerBlackjack = isBlackjack(dealer);
  if (playerBlackjack && dealerBlackjack) return { outcome: "push", returned: stake };
  if (playerBlackjack) return { outcome: "blackjack", returned: stake * 2.5 };
  if (dealerBlackjack) return { outcome: "lose", returned: 0 };

  const playerTotal = handValue(player).total;
  if (playerTotal > 21) return { outcome: "lose", returned: 0 };
  const dealerTotal = handValue(dealer).total;
  if (dealerTotal > 21 || playerTotal > dealerTotal) return { outcome: "win", returned: stake * 2 };
  if (playerTotal === dealerTotal) return { outcome: "push", returned: stake };
  return { outcome: "lose", returned: 0 };
}