import type { GameProps } from "@casino/game-contract";
import { useState, type CSSProperties } from "react";
import { type Bet, type Color, betKey, betLabel, colorOf, settle, spinWheel } from "./rules.ts";

const CHIPS = [5, 10, 25, 100] as const;
const SPIN_MS = 1200;
const HISTORY_SIZE = 12;

interface PlacedBet {
  bet: Bet;
  amount: number;
}

const COLOR_BG: Record<Color, string> = { red: "#c0392b", black: "#1c1c1c", green: "#1e8449" };
const NEUTRAL_BG = "rgba(0, 0, 0, 0.25)";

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

// Estilos inline para não colidir com o CSS do host.
const styles = {
  root: {
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
    padding: "1.5rem",
    borderRadius: 16,
    background: "radial-gradient(circle at top, #1e8449, #0b3d20)",
    border: "2px solid #e0a800",
    color: "#f5f1e6",
    fontFamily: "system-ui, sans-serif",
  },
  header: { display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" },
  title: { margin: 0, color: "#e0a800", letterSpacing: "0.1em", textTransform: "uppercase" },
  history: { display: "flex", gap: "0.3rem", flexWrap: "wrap", flex: 1 },
  historyItem: {
    display: "grid",
    placeItems: "center",
    width: 28,
    height: 28,
    borderRadius: "50%",
    fontSize: "0.75rem",
    fontWeight: 700,
  },
  result: {
    display: "grid",
    placeItems: "center",
    width: 72,
    height: 72,
    borderRadius: "50%",
    fontSize: "1.8rem",
    fontWeight: 900,
    border: "3px solid #e0a800",
  },
  board: { display: "grid", gridTemplateColumns: "48px repeat(12, minmax(0, 1fr))", gap: 4 },
  cell: {
    position: "relative",
    minHeight: 44,
    border: "1px solid rgba(255, 255, 255, 0.35)",
    borderRadius: 6,
    color: "white",
    fontWeight: 700,
    cursor: "pointer",
    padding: "0.25rem",
  },
  chipBadge: {
    position: "absolute",
    top: -8,
    right: -8,
    minWidth: 24,
    height: 24,
    padding: "0 4px",
    borderRadius: 12,
    background: "#e0a800",
    color: "#1b0d00",
    fontSize: "0.7rem",
    display: "grid",
    placeItems: "center",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.5)",
  },
  controls: { display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" },
  chip: {
    width: 44,
    height: 44,
    borderRadius: "50%",
    border: "3px dashed #f5f1e6",
    background: "#7d3c98",
    color: "white",
    fontWeight: 800,
    cursor: "pointer",
  },
  chipActive: { background: "#e0a800", color: "#1b0d00", borderStyle: "solid" },
  clear: {
    padding: "0.6rem 1rem",
    borderRadius: 10,
    border: "1px solid #f5f1e6",
    background: "transparent",
    color: "#f5f1e6",
    cursor: "pointer",
  },
  spin: {
    padding: "0.7rem 2rem",
    borderRadius: 10,
    border: "none",
    background: "#c0392b",
    color: "white",
    fontWeight: 800,
    fontSize: "1rem",
    cursor: "pointer",
    marginLeft: "auto",
  },
  message: { margin: 0, minHeight: "1.5em" },
  footer: { display: "flex", gap: "1.5rem", flexWrap: "wrap", opacity: 0.85, fontSize: "0.85rem" },
} satisfies Record<string, CSSProperties>;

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

  const renderCell = (bet: Bet, label: string, background: string, position: CSSProperties) => {
    const key = betKey(bet);
    const amount = bets[key]?.amount;
    return (
      <button
        key={key}
        style={{ ...styles.cell, background, ...position }}
        onClick={() => place(bet)}
        disabled={spinning}
        title={`Apostar ${chip} em ${betLabel(bet)}`}
      >
        {label}
        {amount ? <span style={styles.chipBadge}>{amount}</span> : null}
      </button>
    );
  };

  return (
    <div style={styles.root}>
      <div style={styles.header}>
        <h2 style={styles.title}>Roleta Europeia</h2>
        <div style={styles.history} aria-label="Últimos números">
          {history.map((n, i) => (
            <span key={i} style={{ ...styles.historyItem, background: COLOR_BG[colorOf(n)] }}>
              {n}
            </span>
          ))}
        </div>
        <div
          style={{
            ...styles.result,
            background: lastNumber === null ? NEUTRAL_BG : COLOR_BG[colorOf(lastNumber)],
            opacity: spinning ? 0.4 : 1,
          }}
        >
          {spinning ? "..." : (lastNumber ?? "-")}
        </div>
      </div>

      <div style={styles.board}>
        {renderCell({ kind: "straight", number: 0 }, "0", COLOR_BG.green, {
          gridColumn: "1",
          gridRow: "1 / span 3",
        })}
        {ROWS.map((row, r) =>
          row.map((n, i) =>
            renderCell({ kind: "straight", number: n }, String(n), COLOR_BG[colorOf(n)], {
              gridColumn: String(i + 2),
              gridRow: String(r + 1),
            }),
          ),
        )}
        {DOZENS.map((bet, d) =>
          renderCell(bet, betLabel(bet), NEUTRAL_BG, { gridColumn: `${2 + d * 4} / span 4`, gridRow: "4" }),
        )}
        {OUTSIDE.map((bet, k) =>
          renderCell(
            bet,
            betLabel(bet),
            bet.kind === "red" ? COLOR_BG.red : bet.kind === "black" ? COLOR_BG.black : NEUTRAL_BG,
            { gridColumn: `${2 + k * 2} / span 2`, gridRow: "5" },
          ),
        )}
      </div>

      <div style={styles.controls}>
        <span>Ficha:</span>
        {CHIPS.map((value) => (
          <button
            key={value}
            style={value === chip ? { ...styles.chip, ...styles.chipActive } : styles.chip}
            onClick={() => setChip(value)}
            disabled={spinning}
          >
            {value}
          </button>
        ))}
        <button style={styles.clear} onClick={() => setBets({})} disabled={spinning || total === 0}>
          Limpar apostas
        </button>
        <button style={styles.spin} onClick={spin} disabled={spinning}>
          {spinning ? "A girar..." : `Girar (${total})`}
        </button>
      </div>

      <p style={styles.message}>{message}</p>
      <div style={styles.footer}>
        <span>Saldo: {wallet.balance} créditos</span>
        <span>Pleno 35:1 · Dúzia 2:1 · Cor, Par/Ímpar, 1-18/19-36 1:1 · O zero perde as apostas exteriores</span>
      </div>
    </div>
  );
}