import type { GameDefinition } from "./games/registry.ts";

/** Garante que o prefixo começa e acaba em "/" ("" e "/" → "/"; "casino-launcher" → "/casino-launcher/"). */
export function normalizeBase(base: string): string {
  const trimmed = base.trim().replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}/` : "/";
}

/**
 * Id do jogo no caminho, ou null para o lobby.
 * Só conta um segmento logo a seguir ao prefixo: "/blackjack" e "/blackjack/" → "blackjack";
 * "/", "/blackjack/extra" ou um caminho fora do prefixo → null.
 */
export function gameIdFromPath(pathname: string, base: string): string | null {
  const prefix = normalizeBase(base);
  if (!pathname.startsWith(prefix)) return null;
  const rest = pathname.slice(prefix.length).replace(/\/$/, "");
  if (rest === "" || rest.includes("/")) return null;
  try {
    return decodeURIComponent(rest).toLowerCase();
  } catch {
    return null;
  }
}

/** Caminho do jogo ("/blackjack" com prefixo "/"), ou o prefixo para o lobby. */
export function pathForGame(gameId: string | null, base: string): string {
  const prefix = normalizeBase(base);
  return gameId ? `${prefix}${encodeURIComponent(gameId)}` : prefix;
}

/** Jogo jogável com esse id: disponível e com remote. Desconhecido ou "em breve" → null. */
export function findPlayableGame(gameId: string | null, list: readonly GameDefinition[]): GameDefinition | null {
  if (!gameId) return null;
  const game = list.find((g) => g.id === gameId);
  return game && game.status === "available" && game.remote ? game : null;
}