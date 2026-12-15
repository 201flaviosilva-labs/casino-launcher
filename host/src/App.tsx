import type { GameWallet } from "@casino/game-contract";
import { useEffect, useRef, useState } from "react";
import * as S from "./App.styles.ts";
import { GameCard } from "./components/GameCard.tsx";
import { GameHost } from "./components/GameHost.tsx";
import type { GameDefinition } from "./games/registry.ts";
import { games } from "./games/registry.ts";
import { findPlayableGame, gameIdFromPath, pathForGame } from "./routing.ts";

const INITIAL_BALANCE = 1000;
const PLAYER = { name: "Jogador Demo" };
const APP_TITLE = "Casino Launcher";
// "/" em desenvolvimento, "/casino-launcher/" no GitHub Pages.
const BASE = import.meta.env.BASE_URL;

/** Jogo indicado no URL atual (ex.: /blackjack), ou null para o lobby. */
function gameFromLocation(): GameDefinition | null {
  return findPlayableGame(gameIdFromPath(window.location.pathname, BASE), games);
}

export default function App() {
  const balanceRef = useRef(INITIAL_BALANCE);
  const [balance, setBalanceState] = useState(INITIAL_BALANCE);
  const [activeGame, setActiveGame] = useState<GameDefinition | null>(gameFromLocation);

  const setBalance = (value: number) => {
    balanceRef.current = value;
    setBalanceState(value);
  };

  // Cada jogo tem o seu sub-path (ex.: /blackjack), para poder ser partilhado.
  const openGame = (game: GameDefinition | null) => {
    const path = pathForGame(game?.id ?? null, BASE);
    if (window.location.pathname !== path) window.history.pushState(null, "", path);
    setActiveGame(game);
  };

  useEffect(() => {
    // Um URL de jogo desconhecido ou indisponível volta ao lobby, sem deixar entrada no histórico.
    const canonical = pathForGame(gameFromLocation()?.id ?? null, BASE);
    if (window.location.pathname !== canonical) window.history.replaceState(null, "", canonical);

    // Botões Voltar/Avançar do browser.
    const onPopState = () => setActiveGame(gameFromLocation());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    document.title = activeGame ? `${activeGame.name} · ${APP_TITLE}` : APP_TITLE;
  }, [activeGame]);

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
        <S.Brand onClick={() => openGame(null)}>{APP_TITLE}</S.Brand>
        <S.Wallet>
          <S.Player>{PLAYER.name}</S.Player>
          <S.Balance>{balance.toLocaleString("pt-PT")} créditos</S.Balance>
          <S.ResetButton onClick={() => setBalance(INITIAL_BALANCE)}>Repor saldo</S.ResetButton>
        </S.Wallet>
      </S.Header>

      <S.Main>
        {activeGame ? (
          <GameHost game={activeGame} player={PLAYER} wallet={wallet} onExit={() => openGame(null)} />
        ) : (
          <section>
            <S.Title>Lobby</S.Title>
            <S.Subtitle>Cada jogo é um micro front end carregado em runtime via Module Federation. Projeto de laboratório construído por IA.</S.Subtitle>
            <S.Grid>
              {games.map((game) => (
                <GameCard key={game.id} game={game} onPlay={() => openGame(game)} />
              ))}
            </S.Grid>
          </section>
        )}
      </S.Main>
    </S.Layout>
  );
}