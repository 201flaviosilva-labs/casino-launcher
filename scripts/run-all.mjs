// Arranca o host e todos os jogos em paralelo, com o mesmo script npm em cada um.
//
// Uso: node scripts/run-all.mjs dev       (npm run dev)
//      node scripts/run-all.mjs preview   (npm run preview)
//
// Os jogos são descobertos em games/: um jogo novo entra sem mexer no package.json.
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MODES = ["dev", "preview"];
const GAME_COLORS = ["yellow", "red", "green", "cyan", "blue", "gray", "white"];

const mode = process.argv[2];
if (!MODES.includes(mode)) {
  console.error(`Uso: node scripts/run-all.mjs <${MODES.join("|")}>`);
  process.exit(1);
}

const games = readdirSync(path.join(ROOT, "games"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(path.join(ROOT, "games", entry.name, "package.json")))
  .map((entry) => entry.name)
  .sort((a, b) => order(a) - order(b) || a.localeCompare(b));

// Mantém a ordem histórica (a das portas); jogos novos vão para o fim, por ordem alfabética.
function order(game) {
  const known = ["slots", "roulette", "blackjack", "bingo", "dice", "crash"].indexOf(game);
  return known === -1 ? Number.MAX_SAFE_INTEGER : known;
}

const commands = [
  { name: "host", command: `npm run ${mode} -w host`, prefixColor: "magenta" },
  ...games.map((game, index) => ({
    name: game,
    command: `npm run ${mode} -w games/${game}`,
    prefixColor: GAME_COLORS[index % GAME_COLORS.length],
  })),
];

const mod = await import("concurrently");
const concurrently = mod.concurrently ?? mod.default?.concurrently ?? mod.default;

const { result } = concurrently(commands, { cwd: ROOT });
result.then(
  () => process.exit(0),
  () => process.exit(1),
);