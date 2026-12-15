import type { GameWallet } from "@casino/game-contract";
import { useRef, useState } from "react";
import * as S from "./App.styles.ts";
import { GameCard } from "./components/GameCard.tsx";
import { GameHost } from "./components/GameHost.tsx";
import type { GameDefinition } from "./games/registry.ts";
import { games } from "./games/registry.ts";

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
    <S.Layout>
      <S.Header>
        <S.Brand onClick={() => setActiveGame(null)}>Casino Launcher</S.Brand>
        <S.Wallet>
          <S.Player>{PLAYER.name}</S.Player>
          <S.Balance>{balance.toLocaleString("pt-PT")} créditos</S.Balance>
          <S.ResetButton onClick={() => setBalance(INITIAL_BALANCE)}>Repor saldo</S.ResetButton>
        </S.Wallet>
      </S.Header>

      <S.Main>
        {activeGame ? (
          <GameHost game={activeGame} player={PLAYER} wallet={wallet} onExit={() => setActiveGame(null)} />
        ) : (
          <section>
            <S.Title>Lobby</S.Title>
            <S.Subtitle>Cada jogo é um micro front end carregado em runtime via Module Federation. Projeto de laboratório construído por IA.</S.Subtitle>
            <S.Grid>
              {games.map((game) => (
                <GameCard key={game.id} game={game} onPlay={() => setActiveGame(game)} />
              ))}
            </S.Grid>
          </section>
        )}
      </S.Main>
    </S.Layout>
  );
}