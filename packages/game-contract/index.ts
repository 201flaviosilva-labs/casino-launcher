import type { ComponentType } from "react";

/**
 * Contrato entre o launcher (host) e cada jogo (remote).
 * Cada remote expõe o módulo "./Game" com um componente React por omissão
 * que recebe estas props. A carteira pertence ao host: o jogo só pede débitos e créditos.
 * Este pacote contém apenas tipos (não tem código em runtime).
 */
export interface GameWallet {
  /** Saldo atual, em créditos. */
  balance: number;
  /** Debita uma aposta. Devolve false se o montante for inválido ou o saldo insuficiente. */
  debit(amount: number): boolean;
  /** Credita um prémio. */
  credit(amount: number): void;
}

export interface GamePlayer {
  name: string;
}

export interface GameProps {
  player: GamePlayer;
  wallet: GameWallet;
  /** Pede ao host para fechar o jogo e voltar ao lobby. */
  onExit(): void;
}

export interface GameModule {
  default: ComponentType<GameProps>;
}