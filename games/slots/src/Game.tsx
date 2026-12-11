import type { GameProps } from "@casino/game-contract";
import { useState, type CSSProperties } from "react";
import { BETS, evaluateSpin, randomSymbol, type SlotSymbol } from "./rules.ts";

const SPIN_MS = 600;

// Estilos inline para não colidir com o CSS do host.
const styles = {
  root: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "1.25rem",
    padding: "2rem",
    borderRadius: 16,
    background: "linear-gradient(180deg, #3b1d00, #1b0d00)",
    border: "2px solid #e0a800",
    color: "#f5f1e6",
    fontFamily: "system-ui, sans-serif",
  },
  title: { margin: 0, color: "#e0a800", letterSpacing: "0.1em", textTransform: "uppercase" },
  reels: { display: "flex", gap: "0.75rem" },
  reel: {
    display: "grid",
    placeItems: "center",
    width: 110,
    height: 130,
    borderRadius: 12,
    background: "#fffaf0",
    color: "#1b0d00",
    fontSize: "2.4rem",
    fontWeight: 900,
    boxShadow: "inset 0 -6px 0 rgba(0,0,0,0.15)",
  },
  bets: { display: "flex", gap: "0.5rem" },
  bet: {
    padding: "0.4rem 0.9rem",
    borderRadius: 999,
    border: "1px solid #e0a800",
    background: "transparent",
    color: "#e0a800",
    cursor: "pointer",
  },
  betActive: { background: "#e0a800", color: "#1b0d00" },
  spin: {
    padding: "0.8rem 2.5rem",
    borderRadius: 10,
    border: "none",
    background: "#c0392b",
    color: "white",
    fontSize: "1.1rem",
    fontWeight: 800,
    cursor: "pointer",
  },
  message: { minHeight: "1.5em", margin: 0 },
  footer: { display: "flex", gap: "1.5rem", opacity: 0.8, fontSize: "0.9rem" },
} satisfies Record<string, CSSProperties>;

export default function SlotsGame({ player, wallet }: GameProps) {
  const [reels, setReels] = useState<SlotSymbol[]>(["7", "7", "7"]);
  const [bet, setBet] = useState<number>(BETS[0]);
  const [spinning, setSpinning] = useState(false);
  const [message, setMessage] = useState(`Boa sorte, ${player.name}!`);

  function spin() {
    if (spinning) return;
    if (!wallet.debit(bet)) {
      setMessage("Saldo insuficiente para esta aposta.");
      return;
    }
    setSpinning(true);
    setMessage("A girar...");
    window.setTimeout(() => {
      const result = [randomSymbol(), randomSymbol(), randomSymbol()];
      const win = evaluateSpin(result, bet);
      setReels(result);
      setSpinning(false);
      if (win > 0) {
        wallet.credit(win);
        setMessage(`Ganhou ${win} créditos!`);
      } else {
        setMessage("Sem prémio. Tente outra vez.");
      }
    }, SPIN_MS);
  }

  return (
    <div style={styles.root}>
      <h2 style={styles.title}>Fruit Slots</h2>
      <div style={styles.reels}>
        {reels.map((symbol, index) => (
          <div key={index} style={{ ...styles.reel, opacity: spinning ? 0.4 : 1 }}>
            {spinning ? "?" : symbol}
          </div>
        ))}
      </div>
      <div style={styles.bets}>
        {BETS.map((value) => (
          <button
            key={value}
            style={value === bet ? { ...styles.bet, ...styles.betActive } : styles.bet}
            onClick={() => setBet(value)}
            disabled={spinning}
          >
            {value}
          </button>
        ))}
      </div>
      <button style={styles.spin} onClick={spin} disabled={spinning}>
        {spinning ? "A girar..." : `Girar (${bet})`}
      </button>
      <p style={styles.message}>{message}</p>
      <div style={styles.footer}>
        <span>Saldo: {wallet.balance} créditos</span>
        <span>3x"7" = 50x · 3 iguais = 10x · 2 iguais = 2x</span>
      </div>
    </div>
  );
}