export type GameStatus = "available" | "coming-soon";

export interface GameRemote {
  /** Nome do remote, igual ao `name` do plugin de federation no projeto do jogo. */
  name: string;
  /** URL do remoteEntry.js publicado pelo jogo. */
  entry: string;
}

export interface GameDefinition {
  id: string;
  name: string;
  description: string;
  accent: string;
  status: GameStatus;
  remote?: GameRemote;
}

/**
 * Registo de jogos do launcher. Para adicionar um jogo novo:
 * criar o remote em games/<jogo>, expor "./Game" e acrescentar aqui a entrada.
 */
export const games: GameDefinition[] = [
  {
    id: "slots",
    name: "Fruit Slots",
    description: "Slot machine clássica de 3 rolos.",
    accent: "#e0a800",
    status: "available",
    remote: {
      name: "slots",
      entry: import.meta.env.VITE_SLOTS_REMOTE_URL ?? "http://127.0.0.1:5174/remoteEntry.js",
    },
  },
  {
    id: "roulette",
    name: "Roleta Europeia",
    description: "37 números: pleno, cor, par/ímpar, metades e dúzias.",
    accent: "#c0392b",
    status: "available",
    remote: {
      name: "roulette",
      entry: import.meta.env.VITE_ROULETTE_REMOTE_URL ?? "http://127.0.0.1:5175/remoteEntry.js",
    },
  },
  {
    id: "blackjack",
    name: "Blackjack",
    description: "Chega aos 21 sem rebentar. Blackjack paga 3:2.",
    accent: "#16a085",
    status: "available",
    remote: {
      name: "blackjack",
      entry: import.meta.env.VITE_BLACKJACK_REMOTE_URL ?? "http://127.0.0.1:5176/remoteEntry.js",
    },
  },
  {
    id: "bingo",
    name: "Bingo",
    description: "75 bolas, até 4 cartões. Linhas e cartão cheio dão prémio.",
    accent: "#8e44ad",
    status: "available",
    remote: {
      name: "bingo",
      entry: import.meta.env.VITE_BINGO_REMOTE_URL ?? "http://127.0.0.1:5177/remoteEntry.js",
    },
  },
  {
    id: "dice",
    name: "Role the Dice",
    description: "Escolhe um número de 1 a 6. Acertar paga 5,7x a aposta.",
    accent: "#2e86c1",
    status: "available",
    remote: {
      name: "dice",
      entry: import.meta.env.VITE_DICE_REMOTE_URL ?? "http://127.0.0.1:5178/remoteEntry.js",
    },
  },
  {
    id: "crash",
    name: "Crash",
    description: "O multiplicador sobe até rebentar. Retira a tempo e ganha a aposta x multiplicador.",
    accent: "#e74c3c",
    status: "available",
    remote: {
      name: "crash",
      entry: import.meta.env.VITE_CRASH_REMOTE_URL ?? "http://127.0.0.1:5179/remoteEntry.js",
    },
  },
];