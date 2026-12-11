// Gera a pasta deploy/ com o launcher (host) e todos os jogos, pronta a publicar como um único site (ex.: Netlify).
//
//   deploy/
//   ├── index.html, assets/...      ← host
//   ├── _headers                     ← regras de cache para o Netlify
//   └── games/<jogo>/                ← cada jogo, com o seu remoteEntry.js
//
// Uso: npm run build:deploy            (corre os testes antes)
//      npm run build:deploy -- --skip-tests
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "deploy");
const skipTests = process.argv.includes("--skip-tests");

// Todos os jogos em games/ entram automaticamente. O nome da pasta é o nome do remote.
const games = readdirSync(path.join(ROOT, "games"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(path.join(ROOT, "games", entry.name, "package.json")))
  .map((entry) => entry.name)
  .sort();

function run(label, command, env = {}) {
  console.log(`\n==> ${label}`);
  const result = spawnSync(command, {
    cwd: ROOT,
    stdio: "inherit",
    shell: true,
    env: { ...process.env, ...env },
  });
  if (result.status !== 0) {
    console.error(`\nFalhou: ${label}`);
    process.exit(result.status ?? 1);
  }
}

if (games.length === 0) {
  console.error("Nenhum jogo encontrado em games/.");
  process.exit(1);
}
console.log(`Jogos: ${games.join(", ")}`);

if (!skipTests) run("Testes", "npm test");

// 1. Cada jogo é compilado para ser servido em /games/<jogo>/.
for (const game of games) {
  run(`Build do jogo ${game}`, `npm run build -w games/${game}`, { PUBLIC_BASE: `/games/${game}/` });
}

// 2. O host carrega os jogos do mesmo domínio: VITE_<JOGO>_REMOTE_URL=/games/<jogo>/remoteEntry.js.
const hostEnv = Object.fromEntries(
  games.map((game) => [`VITE_${game.toUpperCase()}_REMOTE_URL`, `/games/${game}/remoteEntry.js`]),
);
run("Build do host", "npm run build -w host", hostEnv);

// 3. Junta tudo numa só pasta.
rmSync(OUT, { recursive: true, force: true });
cpSync(path.join(ROOT, "host", "dist"), OUT, { recursive: true });
for (const game of games) {
  cpSync(path.join(ROOT, "games", game, "dist"), path.join(OUT, "games", game), { recursive: true });
}

// 4. Regras de cache do Netlify: remoteEntry.js e index.html sem cache (para apanhar versões novas logo);
//    ficheiros em assets/ têm hash no nome e podem ficar em cache longa.
const IMMUTABLE = "  Cache-Control: public, max-age=31536000, immutable";
const NO_CACHE = "  Cache-Control: no-cache";
const headers = [
  "# Gerado por scripts/build-deploy.mjs. Não editar à mão.",
  "/index.html",
  NO_CACHE,
  "/assets/*",
  IMMUTABLE,
  ...games.flatMap((game) => [`/games/${game}/remoteEntry.js`, NO_CACHE, `/games/${game}/assets/*`, IMMUTABLE]),
  "",
].join("\n");
writeFileSync(path.join(OUT, "_headers"), headers);

console.log(`\nPronto: ${path.relative(ROOT, OUT)}/ tem o launcher e ${games.length} jogos.`);
console.log("Publica com: npm run netlify:preview  |  npm run netlify:prod  |  ou arrasta a pasta deploy/ para o Netlify.");