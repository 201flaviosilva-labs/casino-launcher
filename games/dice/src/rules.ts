export type Face = 1 | 2 | 3 | 4 | 5 | 6;

export const FACES: readonly Face[] = [1, 2, 3, 4, 5, 6];

/** Margem da casa: 5% de cada crédito apostado, em média. */
export const HOUSE_EDGE = 0.05;

/** Retorno teórico ao jogador (RTP): 95%. */
export const RTP = 1 - HOUSE_EDGE;

/** Probabilidade de acertar: 1/6, igual para qualquer número escolhido. */
export const WIN_PROBABILITY = 1 / FACES.length;

/**
 * Pagamento de um acerto, em percentagem da aposta.
 * Jogo justo = 1 / probabilidade = 6x; com a margem da casa: 6 x (1 - 0,05) = 5,7x.
 * É igual para todas as faces, por isso nenhum número é melhor do que outro.
 * Guardado em centésimas (570) para o cálculo do prémio ser feito em inteiros.
 */
const PAYOUT_PERCENT = Math.round(FACES.length * RTP * 100);

/** Multiplicador do prémio: 5,7x a aposta. */
export const PAYOUT_MULTIPLIER = PAYOUT_PERCENT / 100;

export function isFace(n: number): n is Face {
  return Number.isInteger(n) && n >= 1 && n <= 6;
}

function assertFace(n: number, what: string): asserts n is Face {
  if (!isFace(n)) throw new RangeError(`${what} inválido: ${n}`);
}

/** Lança o dado. `random` deve devolver valores em [0, 1). */
export function rollDie(random: () => number = Math.random): Face {
  return (Math.min(5, Math.floor(random() * 6)) + 1) as Face;
}

/**
 * Resultado de um lançamento. `returned` é o total pago ao jogador:
 * aposta x 5,7 (arredondado para baixo) quando acerta, 0 quando falha.
 */
export function settleRoll(pick: number, rolled: number, stake: number): { won: boolean; returned: number } {
  assertFace(pick, "Número escolhido");
  assertFace(rolled, "Face sorteada");
  if (!Number.isFinite(stake) || stake <= 0) {
    throw new RangeError(`Aposta inválida: ${stake}`);
  }
  const won = pick === rolled;
  return { won, returned: won ? Math.floor((stake * PAYOUT_PERCENT) / 100) : 0 };
}

/** Retorno esperado por crédito apostado ao escolher `pick`: média sobre as 6 faces possíveis. */
export function expectedReturn(pick: number): number {
  assertFace(pick, "Número escolhido");
  const stake = 100;
  const total = FACES.reduce((sum, rolled) => sum + settleRoll(pick, rolled, stake).returned, 0);
  return total / FACES.length / stake;
}