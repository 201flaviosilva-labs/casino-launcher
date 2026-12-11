import type { GameProps } from "@casino/game-contract";
import { useState } from "react";
import { ThemeProvider } from "styled-components";
import * as S from "./Game.styles.ts";
import { type Bet, betKey, betLabel, colorOf, settle, spinWheel } from "./rules.ts";
import { theme } from "./styles/index.ts";

const CHIPS = [5, 10, 25, 100] as const;
const SPIN_MS = 1200;
const HISTORY_SIZE = 12;

interface PlacedBet {
  bet: Bet;
  amount: number;
}

// Mesa clássica: linha de cima 3, 6, 9...; meio 2, 5, 8...; baixo 1, 4, 7...
const ROWS: number[][] = [3, 2, 1].map((start) => Array.from({ length: 12 }, (_, i) => start + i * 3));
const DOZENS: Bet[] = [
  { kind: "dozen", dozen: 1 },
  { kind: "dozen", dozen: 2 },
  { kind: "dozen", dozen: 3 },
];
const OUTSIDE: Bet[] = [
  { kind: "low" },
  { kind: "even" },
  { kind: "red" },
  { kind: "black" },
  { kind: "odd" },
  { kind: "high" },
];

export default function RouletteGame({ player, wallet }: GameProps) {
  const [chip, setChip] = useState<number>(CHIPS[1]);
  const [bets, setBets] = useState<Record<string, PlacedBet>>({});
  const [spinning, setSpinning] = useState(false);
  const [lastNumber, setLastNumber] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [message, setMessage] = useState(`Façam as vossas apostas, ${player.name}.`);

  const total = Object.values(bets).reduce((sum, placed) => sum + placed.amount, 0);

  function place(bet: Bet) {
    if (spinning) return;
    const key = betKey(bet);
    setBets((prev) => ({ ...prev, [key]: { bet, amount: (prev[key]?.amount ?? 0) + chip } }));
  }

  function spin() {
    if (spinning) return;
    if (total === 0) {
      setMessage("Coloque pelo menos uma aposta.");
      return;
    }
    if (!wallet.debit(total)) {
      setMessage("Saldo insuficiente para o total apostado.");
      return;
    }
    const placed = Object.values(bets);
    const staked = total;
    setSpinning(true);
    setMessage("Rien ne va plus...");
    window.setTimeout(() => {
      const n = spinWheel();
      const returned = placed.reduce((sum, p) => sum + settle(p.bet, p.amount, n), 0);
      setLastNumber(n);
      setHistory((prev) => [n, ...prev].slice(0, HISTORY_SIZE));
      setBets({});
      setSpinning(false);
      if (returned > 0) {
        wallet.credit(returned);
        setMessage(`Saiu ${n}. Recebe ${returned} créditos (apostou ${staked}).`);
      } else {
        setMessage(`Saiu ${n}. Sem prémio desta vez.`);
      }
    }, SPIN_MS);
  }

  const renderCell = (bet: Bet, label: string, tone: S.CellTone, column: string, row: string) => {
    const key = betKey(bet);
    const amount = bets[key]?.amount;
    return (
      <S.Cell
        key={key}
        $tone={tone}
        $column={column}
        $row={row}
        onClick={() => place(bet)}
        disabled={spinning}
        title={`Apostar ${chip} em ${betLabel(bet)}`}
      >
        {label}
        {amount ? <S.ChipBadge>{amount}</S.ChipBadge> : null}
      </S.Cell>
    );
  };

  return (
    <ThemeProvider theme={theme}>
      <S.Root>
        <S.Header>
          <S.Title>Roleta Europeia</S.Title>
          <S.History aria-label="Últimos números">
            {history.map((n, i) => (
              <S.HistoryItem key={i} $color={colorOf(n)}>
                {n}
              </S.HistoryItem>
            ))}
          </S.History>
          <S.Result $tone={lastNumber === null ? "neutral" : colorOf(lastNumber)} $spinning={spinning}>
            {spinning ? "..." : (lastNumber ?? "-")}
          </S.Result>
        </S.Header>

        <S.Board>
          {renderCell({ kind: "straight", number: 0 }, "0", "green", "1", "1 / span 3")}
          {ROWS.map((row, r) =>
            row.map((n, i) =>
              renderCell({ kind: "straight", number: n }, String(n), colorOf(n), String(i + 2), String(r + 1)),
            ),
          )}
          {DOZENS.map((bet, d) => renderCell(bet, betLabel(bet), "neutral", `${2 + d * 4} / span 4`, "4"))}
          {OUTSIDE.map((bet, k) =>
            renderCell(
              bet,
              betLabel(bet),
              bet.kind === "red" ? "red" : bet.kind === "black" ? "black" : "neutral",
              `${2 + k * 2} / span 2`,
              "5",
            ),
          )}
        </S.Board>

        <S.Controls>
          <span>Ficha:</span>
          {CHIPS.map((value) => (
            <S.Chip key={value} $active={value === chip} onClick={() => setChip(value)} disabled={spinning}>
              {value}
            </S.Chip>
          ))}
          <S.ClearButton onClick={() => setBets({})} disabled={spinning || total === 0}>
            Limpar apostas
          </S.ClearButton>
          <S.SpinButton onClick={spin} disabled={spinning}>
            {spinning ? "A girar..." : `Girar (${total})`}
          </S.SpinButton>
        </S.Controls>

        <S.Message>{message}</S.Message>
        <S.Footer>
          <span>Saldo: {wallet.balance} créditos</span>
          <span>Pleno 35:1 · Dúzia 2:1 · Cor, Par/Ímpar, 1-18/19-36 1:1 · O zero perde as apostas exteriores</span>
        </S.Footer>
      </S.Root>
    </ThemeProvider>
  );
}