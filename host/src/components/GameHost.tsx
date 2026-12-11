import type { GameProps } from "@casino/game-contract";
import { Suspense, lazy, useState, type ComponentType, type LazyExoticComponent } from "react";
import { loadGame } from "../federation.ts";
import type { GameDefinition } from "../games/registry.ts";
import { ErrorBoundary } from "./ErrorBoundary.tsx";

type LazyGame = LazyExoticComponent<ComponentType<GameProps>>;

const lazyGames = new Map<string, LazyGame>();

function getLazyGame(remoteName: string): LazyGame {
  let game = lazyGames.get(remoteName);
  if (!game) {
    game = lazy(() => loadGame(remoteName));
    lazyGames.set(remoteName, game);
  }
  return game;
}

interface GameHostProps extends GameProps {
  game: GameDefinition;
}

export function GameHost({ game, ...gameProps }: GameHostProps) {
  const [attempt, setAttempt] = useState(0);
  const remote = game.remote;
  if (!remote) return null;

  const Game = getLazyGame(remote.name);
  const retry = () => {
    lazyGames.delete(remote.name);
    setAttempt((value) => value + 1);
  };

  return (
    <div className="game-host">
      <div className="game-host__bar">
        <button onClick={gameProps.onExit}>Voltar ao lobby</button>
        <span className="game-host__name">{game.name}</span>
        <code className="game-host__entry">{remote.entry}</code>
      </div>

      <ErrorBoundary
        key={attempt}
        fallback={(error) => (
          <div className="game-host__error">
            <h2>Não foi possível carregar o jogo</h2>
            <p>
              O remote <code>{remote.name}</code> não respondeu em <code>{remote.entry}</code>.
              Confirma que está a correr.
            </p>
            <pre>{error.message}</pre>
            <button onClick={retry}>Tentar novamente</button>
          </div>
        )}
      >
        <Suspense fallback={<div className="game-host__loading">A carregar {game.name}...</div>}>
          <Game {...gameProps} />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}