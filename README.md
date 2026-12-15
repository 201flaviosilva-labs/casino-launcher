# Casino Launcher

Protótipo de um **launcher de jogos de casino em React**, construído em **micro front ends**. O launcher (o *host*) é a aplicação que o jogador abre. Cada jogo (um *remote*) é uma aplicação React independente, carregada pelo launcher em runtime através de **Module Federation**.

Cada jogo tem o seu próprio projeto, porta, build e testes. Pode ser desenvolvido e publicado sem tocar no launcher; para aparecer no lobby basta acrescentá-lo ao registo de jogos.

> Os créditos são fictícios e os sorteios usam `Math.random`. Não é adequado para jogo a dinheiro real.

> **Projeto de laboratório construído por IA.** Todo o código, testes e documentação deste repositório foram gerados por inteligência artificial, com orientação e revisão humana. É um projeto de teste, para explorar micro front ends com Module Federation, e não um produto. Usa-o como referência e por tua conta e risco.

---

## Índice

1. [Arquitetura](#arquitetura)
2. [Stack](#stack)
3. [Estrutura de pastas](#estrutura-de-pastas)
4. [Como correr](#como-correr)
5. [O contrato entre launcher e jogos](#o-contrato-entre-launcher-e-jogos)
6. [Registo de jogos](#registo-de-jogos)
7. [Jogos incluídos](#jogos-incluídos)
8. [Estilos (CSS-in-JS)](#estilos-css-in-js)
9. [Testes e qualidade](#testes-e-qualidade)
10. [Adicionar um jogo novo](#adicionar-um-jogo-novo)
11. [Deploy (GitHub Pages)](#deploy-github-pages)
12. [Resolução de problemas](#resolução-de-problemas)
13. [Limitações conhecidas](#limitações-conhecidas)
14. [Licença](#licença)

---

## Arquitetura

```
                ┌──────────────────────────────────────────┐
  Jogador ───▶  │  host (launcher) · http://127.0.0.1:5173  │
                │  lobby · carteira · ErrorBoundary         │
                └───────────────┬──────────────────────────┘
                                │ registerRemotes + loadRemote("<jogo>/Game")
        ┌───────────────┬───────┴───────┬───────────────┬───────────────┬───────────────┬───────────────┐
        ▼               ▼               ▼               ▼               ▼               ▼
  slots :5174     roulette :5175   blackjack :5176   bingo :5177      dice :5178       crash :5179
  remoteEntry.js  remoteEntry.js   remoteEntry.js    remoteEntry.js   remoteEntry.js   remoteEntry.js
  expõe ./Game    expõe ./Game     expõe ./Game      expõe ./Game     expõe ./Game     expõe ./Game

  Partilhados como singleton: react, react-dom, styled-components
  Tipos comuns: packages/game-contract (GameProps, GameWallet)
```

Fluxo de carregamento:

1. No arranque, o host lê `host/src/games/registry.ts` e regista no runtime de Module Federation cada jogo que tem `remote` definido (`registerRemotes`).
2. Quando o jogador clica em **Jogar**, o URL passa a ter o sub-path do jogo (ex.: `http://127.0.0.1:5173/blackjack`, ou `/casino-launcher/blackjack` no GitHub Pages). Abrir esse URL diretamente, ou partilhá-lo, abre o mesmo jogo; os botões Voltar/Avançar do browser também funcionam. Um id desconhecido ou de um jogo "em breve" volta ao lobby. A lógica está em `host/src/routing.ts`, sem router externo.
3. O host pede o módulo `<nome-do-remote>/Game` (`loadRemote`). O runtime descarrega o `remoteEntry.js` do jogo e o componente.
3. O componente do jogo é renderizado dentro do host, com as props do contrato (`player`, `wallet`, `onExit`).
4. Se o remote não responder, um `ErrorBoundary` mostra uma mensagem com **Tentar novamente** e o resto do launcher continua a funcionar.

O React, o React DOM e o styled-components são **partilhados como singleton**: existe uma única cópia de cada no browser, mesmo com vários jogos carregados.

## Stack

| Peça | Versão |
|---|---|
| React | 19 |
| Vite | 8 |
| TypeScript | 6 (estrito) |
| Module Federation | `@module-federation/vite` 1.26 + `@module-federation/runtime` |
| CSS-in-JS | `styled-components` 6 |
| Testes | Vitest 5 |
| Monorepo | npm workspaces |

## Estrutura de pastas

```
casino-launcher/
├── package.json                 ← workspace npm e scripts gerais (dev, build, test…)
├── packages/
│   └── game-contract/           ← só tipos TypeScript: o contrato launcher ↔ jogos
├── host/                        ← o launcher (porta 5173)
│   ├── vite.config.ts           ← Module Federation em modo host
│   └── src/
│       ├── main.tsx             ← regista os remotes, ThemeProvider + GlobalStyles
│       ├── App.tsx / App.styles.ts        ← cabeçalho com saldo, lobby, jogo ativo
│       ├── federation.ts        ← registerRemotes / loadRemote
│       ├── routing.ts           ← sub-path de cada jogo (/blackjack…), com testes
│       ├── games/registry.ts    ← LISTA DE JOGOS
│       ├── styles/              ← theme.ts, GlobalStyles.ts, styled.d.ts, index.ts
│       └── components/
│           ├── GameCard.tsx / GameCard.styles.ts   ← cartão de cada jogo no lobby
│           ├── GameHost.tsx / GameHost.styles.ts   ← carrega o jogo, loading e erro
│           └── ErrorBoundary.tsx                   ← isola falhas de um remote
└── games/
    ├── slots/                   ← Fruit Slots (porta 5174)
    ├── roulette/                ← Roleta Europeia (porta 5175)
    ├── blackjack/               ← Blackjack (porta 5176)
    ├── bingo/                   ← Bingo de 75 bolas (porta 5177)
    ├── dice/                    ← Role the Dice (porta 5178)
    └── crash/                   ← Crash (porta 5179)
```

Todos os jogos seguem a mesma estrutura:

```
games/<jogo>/
├── vite.config.ts        ← Module Federation em modo remote, expõe "./Game"
├── vitest.config.ts      ← config de testes (sem o plugin de federation)   [exceto slots]
└── src/
    ├── Game.tsx          ← componente exposto ao launcher (export default)
    ├── Game.styles.ts    ← styled components do jogo
    ├── rules.ts          ← regras do jogo em funções puras
    ├── rules.test.ts     ← testes das regras                                [exceto slots]
    ├── main.tsx          ← shell standalone: corre o jogo sozinho, com carteira de teste
    └── styles/           ← tema próprio do jogo, GlobalStyles (só standalone), styled.d.ts
```

## Como correr

Requisitos: Node 24 e npm 11 (as versões usadas no desenvolvimento).

```bash
git clone https://github.com/201flaviosilva-labs/casino-launcher.git
cd casino-launcher
npm install        # instala e liga todos os workspaces
npm run dev        # arranca o host e os 6 jogos em paralelo
```

Abre **http://127.0.0.1:5173**.

| Script (na raiz) | O que faz |
|---|---|
| `npm run dev` | Servidores de desenvolvimento do host e de todos os jogos |
| `npm run build` | `tsc -b` + `vite build` em cada workspace |
| `npm run preview` | Serve os builds de produção nas mesmas portas |
| `npm run typecheck` | Só verificação de tipos em cada workspace |
| `npm test` | Testes de todos os workspaces que os têm |
| `npm run build:deploy` | Gera a pasta `deploy/` com tudo pronto a publicar (ver [Deploy](#deploy-github-pages)) |

Para trabalhar num só projeto, usa `-w`:

```bash
npm run dev -w games/roulette    # só a roleta, em http://127.0.0.1:5175, com carteira de teste
npm test -w games/blackjack      # só os testes do blackjack
```

Portas:

| Projeto | Porta | Nome do remote |
|---|---|---|
| host | 5173 | `casino_launcher` |
| slots | 5174 | `slots` |
| roulette | 5175 | `roulette` |
| blackjack | 5176 | `blackjack` |
| bingo | 5177 | `bingo` |
| dice (Role the Dice) | 5178 | `dice` |
| crash | 5179 | `crash` |

Todos os servidores usam `strictPort`: se a porta estiver ocupada, o arranque falha em vez de escolher outra (o registo aponta para portas fixas).

## O contrato entre launcher e jogos

Definido em `packages/game-contract/index.ts`, um pacote **só de tipos** (não tem código em runtime). Cada jogo exporta por omissão, no módulo `./Game`, um componente React com estas props:

```ts
interface GameProps {
  player: { name: string };
  wallet: GameWallet;
  onExit(): void;          // pede ao launcher para voltar ao lobby
}

interface GameWallet {
  balance: number;                  // saldo atual, em créditos
  debit(amount: number): boolean;   // debita uma aposta; false se o saldo não chegar
  credit(amount: number): void;     // credita um prémio
}
```

A **carteira pertence ao launcher**. Os jogos nunca alteram o saldo diretamente: pedem um débito antes de jogar e um crédito quando há prémio. Assim o dinheiro fica num único sítio, e um jogo não pode deixar o saldo negativo.

> Como o pacote só tem tipos, importa-o sempre com `import type`. Um import de valor parte o build do Vite.

## Registo de jogos

`host/src/games/registry.ts` lista os jogos do lobby:

```ts
{
  id: "roulette",
  name: "Roleta Europeia",
  description: "…",
  accent: "#c0392b",                 // cor do cartão no lobby
  status: "available",               // ou "coming-soon"
  remote: {
    name: "roulette",                // igual ao `name` do federation no projeto do jogo
    entry: import.meta.env.VITE_ROULETTE_REMOTE_URL ?? "http://127.0.0.1:5175/remoteEntry.js",
  },
}
```

O URL de cada jogo pode ser trocado por variável de ambiente sem mexer no código: `VITE_SLOTS_REMOTE_URL`, `VITE_ROULETTE_REMOTE_URL`, `VITE_BLACKJACK_REMOTE_URL`, `VITE_BINGO_REMOTE_URL`, `VITE_DICE_REMOTE_URL` e `VITE_CRASH_REMOTE_URL`. Serve, por exemplo, para apontar para um ambiente de testes ou para a CDN de produção.

## Jogos incluídos

### Fruit Slots (`games/slots`)
Slot machine de 3 rolos. Apostas de 10 a 100.
- Três "7": 50x.
- Três símbolos iguais: 10x.
- Dois iguais: 2x.

### Roleta Europeia (`games/roulette`)
Roda de 37 números (0 a 36). Escolhes uma ficha (5 a 100) e clicas nas casas da mesa; podes fazer várias apostas antes de girar.
- Pleno: 35:1.
- Dúzia: 2:1.
- Vermelho/Preto, Par/Ímpar, 1-18/19-36: 1:1.
- O zero faz perder todas as apostas exteriores.

### Blackjack (`games/blackjack`)
Sapato de 6 baralhos, baralhado de novo quando restam menos de 52 cartas. Pedir carta, ficar ou dobrar.
- Blackjack natural: 3:2.
- Vitória: 1:1. Empate devolve a aposta.
- O dealer fica em qualquer 17, incluindo o soft 17.
- Se o jogador rebentar, perde mesmo que o dealer também rebente.

Ainda não tem split, seguro nem várias mãos.

### Bingo (`games/bingo`)
Bingo de 75 bolas com cartões 5x5 (B-I-N-G-O) e centro livre. Compras de 1 a 4 cartões a 10, 20 ou 50 créditos cada e saem 40 bolas. Há dois modos:
- **Automático**: as bolas saem a cada 0,3 s e os cartões marcam-se sozinhos.
- **Manual**: as bolas saem a cada 1,5 s e és tu que clicas nos números dos cartões.
  - Só se marcam números que já saíram; um segundo clique desmarca.
  - Quando saem todas as bolas tens tempo para marcar o que faltar, e carregas em **Conferir cartões**.
  - **Só conta o que marcaste.** No fim, os números que saíram e ficaram por marcar aparecem a tracejado dourado.

Prémios por cartão no fim da ronda:

| Resultado | Paga |
|---|---|
| 1 linha (horizontal, vertical ou diagonal) | 2x |
| 2 linhas | 5x |
| 3 ou mais linhas | 20x |
| Cartão cheio | 500x |

### Role the Dice (`games/dice`)
Escolhes um número de 1 a 6 e a aposta (10 a 100) e lanças o dado.
- Se a face virada para cima for o número escolhido, recebes **5,7x a aposta**, seja qual for o número. Por exemplo, acertar com 10 créditos paga 57.
- Fórmula: prémio = aposta × 6 × (1 − 0,05) = aposta × 5,7.
  - A probabilidade de acertar é 1/6 para qualquer número, por isso o pagamento justo seria 6x.
  - Os 5% são a margem da casa: o retorno teórico ao jogador é 95%, igual para todos os números, e nenhum número é melhor do que outro.
  - O prémio é arredondado para baixo; com as apostas de 10, 20, 50 e 100 dá sempre um número inteiro.
- Se falhares, perdes a aposta.
- Mostra os últimos 10 lançamentos.

### Crash (`games/crash`)
Apostas (10 a 100) e um multiplicador começa a subir a partir de 1,00x, desenhado como uma curva.
- Carregas em **Retirar** quando quiseres e recebes a aposta × o multiplicador desse instante, arredondado para baixo.
- Se o foguete rebentar antes de retirares, perdes a aposta.
- **Retirada automática**: defines um alvo (por exemplo 2,00x) e o jogo retira sozinho se lá chegar. Vazio = manual.
- A curva cresce como m(t) = e^(0,00012·t), com t em ms: chega a 2x em cerca de 5,8 s.
- Mostra os últimos 12 pontos de rebentamento.

Fórmula do ponto de rebentamento: 0,97 ÷ (1 − U), com U aleatório entre 0 e 1, em centésimas e limitado entre 1,00x e 1000x.
- A probabilidade de chegar a um multiplicador m é 0,97 ÷ m.
- O retorno esperado de retirar em qualquer m é m × 0,97 ÷ m = **97%** (margem da casa de 3%). Nenhum alvo é melhor do que outro; muda só o risco.
- Cerca de 4% das rondas rebentam logo em 1,00x, antes do primeiro multiplicador a que se pode retirar (1,01x).

## Estilos (CSS-in-JS)

Todos os estilos usam **styled-components**, na mesma convenção do projeto Quiz. Não há `style=` inline nem ficheiros `.css`.

- Cada projeto tem uma pasta `src/styles/`:
  - `theme.ts`: `export const theme = {…} as const` e `type ThemeType = typeof theme`.
  - `styled.d.ts`: liga `ThemeType` ao `DefaultTheme` do styled-components, para `theme.colors.x` ser tipado.
  - `GlobalStyles.ts`: estilos globais (`createGlobalStyle`).
  - `index.ts`: re-exporta os três.
- Os componentes têm um ficheiro `*.styles.ts` ao lado e usam `import * as S from "./X.styles.ts"` (`<S.Header>`, `<S.Card>`…).
- Estilos dinâmicos via **transient props** com `$` (`$active`, `$accent`, `$marked`…). Estas props não chegam ao DOM.
- **Cada jogo envolve o seu conteúdo no seu próprio `ThemeProvider`**. Assim usa sempre o seu tema, mesmo renderizado dentro do launcher.
- **`GlobalStyles` só é usado em `main.tsx`**: no host e nas shells standalone dos jogos. Nunca no `Game.tsx`, para um jogo não alterar os estilos globais do launcher.
- O `styled-components` é partilhado como singleton no Module Federation. Isto evita várias instâncias da biblioteca no browser, que dariam avisos e classes inconsistentes.

## Testes e qualidade

- As regras de cada jogo estão em `src/rules.ts`, como funções puras sem React. Por isso testam-se diretamente com Vitest, cobrindo fronteiras, casos especiais e entradas inválidas.
- Contagens atuais:

  | Jogo | Testes |
  |---|---|
  | Host (rotas) | 27 |
    | Roleta | 69 |
  | Blackjack | 50 |
  | Bingo | 64 |
  | Role the Dice | 52 |
  | Crash | 53 |
  | Slots | ainda sem testes |

- `npm run build` corre o `tsc -b` em modo estrito antes do `vite build`, por isso um erro de tipos parte o build.

## Adicionar um jogo novo

Exemplo com um jogo `poker` na porta 5180:

1. **Copiar** uma pasta existente, por exemplo `games/bingo`, para `games/poker`.
2. Em `games/poker/package.json`, mudar o nome para `@casino/game-poker`.
3. Em `games/poker/vite.config.ts`:
   - mudar a porta para `5180`;
   - mudar o `name` do federation para `"poker"`;
   - manter o `exposes: { "./Game": "./src/Game.tsx" }` e os `shared` (react, react-dom, styled-components como singleton).
4. **Implementar o jogo**:
   - regras em `src/rules.ts`, com testes em `src/rules.test.ts`;
   - componente em `src/Game.tsx`, que recebe `GameProps` e envolve o conteúdo no `ThemeProvider` do jogo;
   - estilos em `src/Game.styles.ts` e tema em `src/styles/theme.ts`.
5. **Registar no launcher**: acrescentar a entrada em `host/src/games/registry.ts`, com `remote: { name: "poker", entry: "http://127.0.0.1:5180/remoteEntry.js" }`.
6. **Scripts**: nada a fazer. `npm run dev`, `npm run preview` (via `scripts/run-all.mjs`) e `npm run build:deploy` descobrem sozinhos os jogos em `games/`.
7. Correr `npm install` (para o workspace reconhecer o pacote novo), `npm test -w games/poker` e `npm run build`.

## Deploy (GitHub Pages)

O workflow `.github/workflows/deploy-pages.yml` publica o launcher e todos os jogos no GitHub Pages a cada push na `main`. Também pode ser corrido à mão em **Actions → Deploy no GitHub Pages → Run workflow**. O site fica em **https://201flaviosilva-labs.github.io/casino-launcher/**.

Para ativar, uma única vez: **Settings → Pages → Source: GitHub Actions**.

O workflow corre `npm ci` e depois `npm run build:deploy` com `BASE_PATH=/<repositório>/`. O script (`scripts/build-deploy.mjs`) gera a pasta `deploy/` com tudo, pronta a publicar como **um único site**:

```
deploy/
├── index.html, assets/…        ← launcher (host)
├── .nojekyll                    ← o GitHub Pages serve os ficheiros tal como estão
└── games/
    ├── slots/                   ← remoteEntry.js + assets/
    ├── roulette/
    └── …                        ← um por jogo
```

O que o script faz:

1. Corre os testes. `npm run build:deploy -- --skip-tests` salta este passo.
2. Faz o build de cada jogo com `PUBLIC_BASE=<base>games/<jogo>/`. Sem esta variável, o `base` continua a ser o endereço local do `npm run dev`.
3. Faz o build do host com `--base <base>` e `VITE_<JOGO>_REMOTE_URL=<base>games/<jogo>/remoteEntry.js`. Assim os jogos carregam do mesmo domínio que o launcher, sem configurar CORS.
4. Junta tudo em `deploy/` e escreve o `.nojekyll`, para o GitHub Pages não esconder os ficheiros começados por `_` que o Module Federation gera.

Os jogos novos em `games/` entram automaticamente no script.

Para gerar localmente o mesmo build do GitHub Pages:

```bash
BASE_PATH=casino-launcher npm run build:deploy
```

> No Git Bash (Windows), escreve `BASE_PATH=casino-launcher`, sem `/` inicial. O Git Bash converte valores começados por `/` em caminhos do Windows, e o script recusa-os.

> O GitHub Pages não permite definir cabeçalhos de cache. Depois de publicar, um jogo pode demorar alguns minutos a aparecer atualizado.

> Depois de um `build:deploy`, as pastas `dist` ficam com os caminhos de produção. Para voltar a usar o `npm run preview` local, corre de novo `npm run build`.

## Resolução de problemas

**`ERR_CONNECTION_TIMED_OUT` ao abrir `localhost`**
Em algumas máquinas, as ligações ao loopback IPv6 (`::1`) não respondem, e é para lá que `localhost` resolve. Por isso todos os projetos escutam explicitamente em `127.0.0.1`: abre sempre **http://127.0.0.1:5173**.

**"Não foi possível carregar o jogo"**
O remote desse jogo não está a correr ou não responde no URL do registo. Confirma que o `npm run dev` arrancou todos os projetos (cada um aparece com a sua cor no terminal) e carrega em **Tentar novamente**.

**`Port 517x is already in use`**
Já há outro processo nessa porta, normalmente um `npm run dev` anterior que ficou aberto. Fecha-o e volta a arrancar.

**Build falha com `"." is not exported … @casino/game-contract`**
Há um import de valor do pacote de contrato. Usa `import type`: o pacote só exporta tipos.

## Limitações conhecidas

- O saldo vive em memória: reinicia ao recarregar a página. Não há backend, autenticação nem persistência.
- Os sorteios usam `Math.random` e não há cálculo de margem da casa. Não serve para jogo a dinheiro real.
- Os prémios do bingo e das slots são valores de protótipo.
- O blackjack não tem split, seguro nem várias mãos.
- As slots ainda não têm testes de regras.

## Licença

[MIT](LICENSE). Repositório: [github.com/201flaviosilva-labs/casino-launcher](https://github.com/201flaviosilva-labs/casino-launcher).

Problemas e sugestões: [issues](https://github.com/201flaviosilva-labs/casino-launcher/issues).