import type { GameDefinition } from "../games/registry.ts";
import * as S from "./GameCard.styles.ts";

interface GameCardProps {
  game: GameDefinition;
  onPlay: () => void;
}

export function GameCard({ game, onPlay }: GameCardProps) {
  const playable = game.status === "available" && Boolean(game.remote);

  return (
    <S.Card $accent={game.accent}>
      <S.Art $accent={game.accent}>{game.name.charAt(0)}</S.Art>
      <S.Name>{game.name}</S.Name>
      <S.Description>{game.description}</S.Description>
      {playable ? (
        <S.PlayButton $accent={game.accent} onClick={onPlay}>
          Jogar
        </S.PlayButton>
      ) : (
        <S.Soon>Em breve</S.Soon>
      )}
    </S.Card>
  );
}