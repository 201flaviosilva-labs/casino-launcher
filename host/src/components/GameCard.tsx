import type { CSSProperties } from "react";
import type { GameDefinition } from "../games/registry.ts";

interface GameCardProps {
  game: GameDefinition;
  onPlay: () => void;
}

export function GameCard({ game, onPlay }: GameCardProps) {
  const playable = game.status === "available" && Boolean(game.remote);

  return (
    <article className="game-card" style={{ "--accent": game.accent } as CSSProperties}>
      <div className="game-card__art">{game.name.charAt(0)}</div>
      <h2 className="game-card__name">{game.name}</h2>
      <p className="game-card__description">{game.description}</p>
      {playable ? (
        <button className="game-card__play" onClick={onPlay}>
          Jogar
        </button>
      ) : (
        <span className="game-card__soon">Em breve</span>
      )}
    </article>
  );
}