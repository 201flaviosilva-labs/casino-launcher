import type { GameWallet } from "@casino/game-contract";
import { useRef, useState } from "react";
import { GameCard } from "./components/GameCard.tsx";
import { GameHost } from "./components/GameHost.tsx";
import type { GameDefinition } from "./games/registry.ts";
import { games } from "./games/registry.ts";
import "./App.css";

const INITIAL_BALANCE = 1000;
const PLAYER = { name: "Jogador Demo" };

export default function App() {
  const balanceRef = useRef(INITIAL_BALANCE);
  const [balance, setBalanceState] = useState(INITIAL_BALANCE);
  const [activeGame, setActiveGame] = useState<GameDefinition | null>(null);

  const setBalance = (value: number) => {
    balanceRef.current = value;
    setBalanceState(value);
  };

  // A carteira vive no host; os jogos só pedem débitos e créditos.
  const wallet: GameWallet = {
    balance,
    debit: (amount) => {
      if (!Number.isFinite(amount) || amount <= 0 || amount > balanceRef.current) return false;
      setBalance(balanceRef.current - amount);
      return true;
    },
    credit: (amount) => {
      if (!Number.isFinite(amount) || amount <= 0) return;
      setBalance(balanceRef.current + amount);
    },
  };

  return (
    <div className="launcher">
      <header className="launcher__header">
        <button className="launcher__brand" onClick={() => setActiveGame(null)}>
          Casino Launcher
        </button>
        <div className="launcher__wallet">
          <span className="launcher__player">{PLAYER.name}</span>
          <span className="launcher__balance">{balance.toLocaleString("pt-PT")} créditos</span>
          <button className="launcher__reset" onClick={() => setBalance(INITIAL_BALANCE)}>
            Repor saldo
          </button>
        </div>
      </header>

      <main className="launcher__main">
        {activeGame ? (
          <GameHost
            game={activeGame}
            player={PLAYER}
            wallet={wallet}
            onExit={() => setActiveGame(null)}
          />
        ) : (
          <section>
            <h1 className="launcher__title">Lobby</h1>
            <p className="launcher__subtitle">
              Cada jogo é um micro front end carregado em runtime via Module Federation.
            </p>
            <div className="launcher__grid">
              {games.map((game) => (
                <GameCard key={game.id} game={game} onPlay={() => setActiveGame(game)} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}