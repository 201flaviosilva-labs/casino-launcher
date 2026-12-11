import type { GameModule } from "@casino/game-contract";
import { loadRemote, registerRemotes } from "@module-federation/runtime";
import { games } from "./games/registry.ts";

/** Nome do módulo que cada remote tem de expor (ver @casino/game-contract). */
const GAME_EXPOSE = "Game";

let registered = false;

/** Regista no runtime de Module Federation todos os jogos com remote definido. */
export function registerGameRemotes(): void {
  if (registered) return;
  registerRemotes(
    games.flatMap((game) =>
      game.remote ? [{ name: game.remote.name, entry: game.remote.entry, type: "module" }] : [],
    ),
  );
  registered = true;
}

/** Carrega o módulo "./Game" de um remote. */
export async function loadGame(remoteName: string): Promise<GameModule> {
  const module = await loadRemote<GameModule>(`${remoteName}/${GAME_EXPOSE}`);
  if (!module?.default) {
    throw new Error(`O remote "${remoteName}" não expõe um componente por omissão em ./${GAME_EXPOSE}.`);
  }
  return module;
}