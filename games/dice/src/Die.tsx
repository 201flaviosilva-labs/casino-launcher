import * as S from "./Game.styles.ts";
import type { Face } from "./rules.ts";

// Posições das pintas numa grelha 3x3 (0 = canto superior esquerdo, 8 = canto inferior direito).
const PIPS: Record<Face, readonly number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

interface DieProps {
  face: Face;
  size: number;
  rolling?: boolean;
}

export function Die({ face, size, rolling = false }: DieProps) {
  const pips = PIPS[face];
  return (
    <S.DieFace $size={size} $rolling={rolling} role="img" aria-label={`Dado com a face ${face}`}>
      {Array.from({ length: 9 }, (_, i) => (
        <S.Pip key={i} $visible={pips.includes(i)} />
      ))}
    </S.DieFace>
  );
}