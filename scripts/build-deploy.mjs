// Gera a pasta deploy/ com o launcher (host) e todos os jogos, pronta a publicar como um único site estático.
// O workflow .github/workflows/deploy-pages.yml usa este script para publicar no GitHub Pages.
//
//   deploy/
//   ├── index.html, assets/...      ← host
//   ├── .nojekyll                    ← o GitHub Pages serve os ficheiros tal como estão
//   └── games/<jogo>/                ← cada jogo, com o seu remoteEntry.js
//
// Uso: npm run build:deploy                              (site na raiz do domínio; corre os testes antes)
//      BASE_PATH=casino-launcher npm run build:deploy    (site em /casino-launcher/, como no GitHub Pages)
//      npm run build:deploy -- --skip-tests
import { spawnSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "deploy");
const skipTests = process.argv.includes("--skip-tests");

// Prefixo onde o site é servido: "/" por omissão, "/casino-launcher/" no GitHub Pages.
// Aceita "casino-launcher", "/casino-launcher" ou "/casino-launcher/".
const BASE = normalizeBase(process.env.BASE_PATH ?? "/");

function normalizeBase(value) {
  const trimmed = value.trim().replace(/^\/+|\/+$/g, "");
  if (/[:\\\s]/.test(trimmed)) {
    console.error(`BASE_PATH inválido: "${value}". No Git Bash, escreve BASE_PATH=casino-launcher (sem "/" inicial).`);
    process.exit(1);
  }
  return trimmed ? `/${trimmed}/` : "/";
}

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
console.log(`Base: ${BASE}`);

if (!skipTests) run("Testes", "npm test");

// 1. Cada jogo é compilado para ser servido em <base>games/<jogo>/.
for (const game of games) {
  run(`Build do jogo ${game}`, `npm run build -w games/${game}`, { PUBLIC_BASE: `${BASE}games/${game}/` });
}

// 2. O host carrega os jogos do mesmo domínio: VITE_<JOGO>_REMOTE_URL=<base>games/<jogo>/remoteEntry.js.
const hostEnv = Object.fromEntries(
  games.map((game) => [`VITE_${game.toUpperCase()}_REMOTE_URL`, `${BASE}games/${game}/remoteEntry.js`]),
);
run("Build do host", `npm run build -w host -- --base ${BASE}`, hostEnv);

// 3. Junta tudo numa só pasta.
rmSync(OUT, { recursive: true, force: true });
cpSync(path.join(ROOT, "host", "dist"), OUT, { recursive: true });
for (const game of games) {
  cpSync(path.join(ROOT, "games", game, "dist"), path.join(OUT, "games", game), { recursive: true });
}

// 4. Sem processamento Jekyll no GitHub Pages: esconderia os ficheiros começados por "_" do Module Federation.
writeFileSync(path.join(OUT, ".nojekyll"), "");

// 5. Links diretos para um jogo (ex.: /casino-launcher/blackjack): o GitHub Pages serve o 404.html
//    em qualquer caminho que não exista, e o launcher lê o jogo do URL.
copyFileSync(path.join(OUT, "index.html"), path.join(OUT, "404.html"));

console.log(`\nPronto: ${path.relative(ROOT, OUT)}/ tem o launcher e ${games.length} jogos, servidos em ${BASE}.`);