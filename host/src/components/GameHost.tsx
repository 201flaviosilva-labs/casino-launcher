import type { GameProps } from "@casino/game-contract";
import { Suspense, lazy, useState, type ComponentType, type LazyExoticComponent } from "react";
import { loadGame } from "../federation.ts";
import type { GameDefinition } from "../games/registry.ts";
import { ErrorBoundary } from "./ErrorBoundary.tsx";
import * as S from "./GameHost.styles.ts";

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
    <S.Wrapper>
      <S.Bar>
        <S.OutlineButton onClick={gameProps.onExit}>Voltar ao lobby</S.OutlineButton>
        <S.Name>{game.name}</S.Name>
        <S.Entry>{remote.entry}</S.Entry>
      </S.Bar>

      <ErrorBoundary
        key={attempt}
        fallback={(error) => (
          <S.Panel>
            <h2>Não foi possível carregar o jogo</h2>
            <p>
              O remote <code>{remote.name}</code> não respondeu em <code>{remote.entry}</code>. Confirma que está a
              correr.
            </p>
            <S.ErrorDetails>{error.message}</S.ErrorDetails>
            <S.OutlineButton onClick={retry}>Tentar novamente</S.OutlineButton>
          </S.Panel>
        )}
      >
        <Suspense fallback={<S.Panel>A carregar {game.name}...</S.Panel>}>
          <Game {...gameProps} />
        </Suspense>
      </ErrorBoundary>
    </S.Wrapper>
  );
}