/** Margem da casa: 3%. */
export const HOUSE_EDGE = 0.03;

/** Retorno teórico ao jogador (RTP): 97%, seja qual for o multiplicador a que se retira. */
export const RTP = 1 - HOUSE_EDGE;

/** Multiplicador mínimo a que se pode retirar. */
export const MIN_CASHOUT = 1.01;

/** Multiplicador máximo de uma ronda. */
export const MAX_MULTIPLIER = 1000;

/** Velocidade da curva: m(t) = e^(k·t), com t em ms. Chega a 2x em cerca de 5,8 s. */
export const GROWTH_PER_MS = 0.00012;

const RTP_PERCENT = Math.round(RTP * 100);
const EPSILON = 1e-7;

function floor2(x: number): number {
  return Math.floor(x * 100 + EPSILON) / 100;
}

/**
 * Ponto onde a ronda rebenta: 0,97 / (1 - U), com U uniforme em [0, 1), em centésimas,
 * limitado a [1,00x ; 1000x].
 * Assim P(rebentamento >= m) = 0,97 / m para qualquer m >= 1: o retorno esperado de
 * retirar em m é m x 0,97 / m = 97%, igual para todos os alvos.
 */
export function generateCrashPoint(random: () => number = Math.random): number {
  const u = Math.min(Math.max(random(), 0), 1 - 1e-12);
  const hundredths = Math.floor(RTP_PERCENT / (1 - u) + EPSILON);
  return Math.min(MAX_MULTIPLIER, Math.max(100, hundredths) / 100);
}

/** Probabilidade de a ronda chegar pelo menos ao multiplicador `m`. */
export function survivalProbability(m: number): number {
  if (!(m > 1)) return 1;
  return Math.min(1, RTP / m);
}

function assertCashOut(m: number): void {
  if (!Number.isFinite(m) || m < MIN_CASHOUT || m > MAX_MULTIPLIER) {
    throw new RangeError(`Multiplicador de retirada inválido: ${m}`);
  }
}

/** Retorno esperado por crédito apostado de quem retira sempre em `target`. */
export function expectedReturn(target: number): number {
  assertCashOut(target);
  return target * survivalProbability(target);
}

/** Multiplicador mostrado ao fim de `elapsedMs` (arredondado para baixo às centésimas). */
export function multiplierAt(elapsedMs: number): number {
  if (!(elapsedMs > 0)) return 1;
  return Math.min(MAX_MULTIPLIER, floor2(Math.exp(GROWTH_PER_MS * elapsedMs)));
}

/** Tempo, em ms, até a curva chegar ao multiplicador `m`. */
export function timeToReach(m: number): number {
  if (!(m > 1)) return 0;
  return Math.log(m) / GROWTH_PER_MS;
}

/**
 * Resultado de uma ronda. Ganha quem retirou num multiplicador <= ponto de rebentamento;
 * recebe aposta x multiplicador, arredondado para baixo. Sem retirada (null) perde.
 */
export function settleRound(
  stake: number,
  cashOutAt: number | null,
  crashPoint: number,
): { won: boolean; returned: number } {
  if (!Number.isFinite(stake) || stake <= 0) {
    throw new RangeError(`Aposta inválida: ${stake}`);
  }
  if (!Number.isFinite(crashPoint) || crashPoint < 1 || crashPoint > MAX_MULTIPLIER) {
    throw new RangeError(`Ponto de rebentamento inválido: ${crashPoint}`);
  }
  if (cashOutAt === null) return { won: false, returned: 0 };
  assertCashOut(cashOutAt);
  if (cashOutAt > crashPoint) return { won: false, returned: 0 };
  const returned = Math.floor((stake * Math.round(cashOutAt * 100)) / 100 + EPSILON);
  return { won: true, returned };
}

/** Lê o alvo da retirada automática ("2", "2,50", "1.5"). Devolve null se for inválido. */
export function parseTarget(text: string): number | null {
  const trimmed = text.trim().replace(",", ".");
  if (trimmed === "") return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return null;
  const m = floor2(n);
  return m >= MIN_CASHOUT && m <= MAX_MULTIPLIER ? m : null;
}