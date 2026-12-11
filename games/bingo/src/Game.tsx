import type { GameProps } from "@casino/game-contract";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  BALL_COUNT,
  type BingoCard,
  type CardResult,
  FREE,
  LETTERS,
  columnLetter,
  completedLines,
  drawBalls,
  generateCard,
  isMarked,
  settleCard,
} from "./rules.ts";

const PRICES = [10, 20, 50] as const;
const CARD_COUNTS = [1, 2, 3, 4] as const;
const BALLS_PER_ROUND = 40;
const DRAW_MS = 300;

type Phase = "buying" | "drawing" | "done";

// Estilos inline para não colidir com o CSS do host.
const styles = {
  root: {
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
    padding: "1.5rem",
    borderRadius: 16,
    background: "radial-gradient(circle at top, #6c3483, #2e1437)",
    border: "2px solid #e0a800",
    color: "#f5f1e6",
    fontFamily: "system-ui, sans-serif",
  },
  header: { display: "flex", alignItems: "center", gap: "1.25rem", flexWrap: "wrap" },
  title: { margin: 0, color: "#e0a800", letterSpacing: "0.1em", textTransform: "uppercase" },
  ball: {
    display: "grid",
    placeItems: "center",
    width: 76,
    height: 76,
    borderRadius: "50%",
    background: "radial-gradient(circle at 30% 30%, #fffaf0, #e0a800)",
    color: "#1b0d00",
    fontWeight: 900,
    lineHeight: 1.1,
    textAlign: "center",
    boxShadow: "0 3px 8px rgba(0, 0, 0, 0.5)",
  },
  counter: { opacity: 0.85 },
  board: { display: "grid", gridTemplateColumns: "28px repeat(15, minmax(0, 1fr))", gap: 3, fontSize: "0.7rem" },
  boardLetter: { fontWeight: 900, color: "#e0a800", display: "grid", placeItems: "center" },
  boardCell: { display: "grid", placeItems: "center", height: 22, borderRadius: 4, background: "rgba(0, 0, 0, 0.3)" },
  boardCellOn: { background: "#e0a800", color: "#1b0d00", fontWeight: 800 },
  cards: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: "1rem" },
  card: { padding: "0.6rem", borderRadius: 12, background: "#fffaf0", color: "#1b0d00" },
  cardGrid: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 3 },
  cardHead: { textAlign: "center", fontWeight: 900, color: "#6c3483" },
  cell: {
    display: "grid",
    placeItems: "center",
    height: 30,
    borderRadius: 6,
    border: "1px solid #d5c9b1",
    fontWeight: 700,
  },
  cellOn: { background: "#c0392b", color: "white", borderColor: "#c0392b" },
  cardFooter: { marginTop: "0.4rem", fontSize: "0.8rem", fontWeight: 700, textAlign: "center" },
  controls: { display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" },
  option: {
    padding: "0.4rem 0.9rem",
    borderRadius: 999,
    border: "1px solid #e0a800",
    background: "transparent",
    color: "#e0a800",
    cursor: "pointer",
  },
  optionActive: { background: "#e0a800", color: "#1b0d00" },
  action: {
    padding: "0.65rem 1.4rem",
    borderRadius: 10,
    border: "none",
    background: "#c0392b",
    color: "white",
    fontWeight: 800,
    cursor: "pointer",
  },
  message: { margin: 0, minHeight: "1.5em", fontSize: "1.05rem" },
  footer: { display: "flex", gap: "1.5rem", flexWrap: "wrap", opacity: 0.85, fontSize: "0.85rem" },
} satisfies Record<string, CSSProperties>;

function describeCard(result: CardResult | undefined, liveLines: number): string {
  if (!result) return liveLines === 1 ? "1 linha" : `${liveLines} linhas`;
  if (result.full) return `Cartão cheio! ${result.returned} créditos`;
  if (result.returned > 0) return `${result.lines} linha(s) — ${result.returned} créditos`;
  return "Sem prémio";
}

export default function BingoGame({ player, wallet }: GameProps) {
  const [phase, setPhase] = useState<Phase>("buying");
  const [price, setPrice] = useState<number>(PRICES[0]);
  const [cardCount, setCardCount] = useState<number>(CARD_COUNTS[1]);
  const [cards, setCards] = useState<BingoCard[]>([]);
  const [balls, setBalls] = useState<number[]>([]);
  const [drawnCount, setDrawnCount] = useState(0);
  const [results, setResults] = useState<CardResult[]>([]);
  const [message, setMessage] = useState(`Olá ${player.name}! Escolha o preço e quantos cartões quer.`);
  const roundSettled = useRef(true);

  const drawn = useMemo(() => new Set(balls.slice(0, drawnCount)), [balls, drawnCount]);
  const lastBall = drawnCount > 0 ? balls[drawnCount - 1] : null;
  const total = price * cardCount;

  function settle(count: number) {
    if (roundSettled.current) return;
    roundSettled.current = true;
    const finalDrawn = new Set(balls.slice(0, count));
    const roundResults = cards.map((card) => settleCard(card, finalDrawn, price));
    const returned = roundResults.reduce((sum, r) => sum + r.returned, 0);
    setDrawnCount(count);
    setResults(roundResults);
    setPhase("done");
    if (returned > 0) {
      wallet.credit(returned);
      setMessage(`Ronda terminada. Recebe ${returned} créditos (gastou ${price * cards.length}).`);
    } else {
      setMessage("Ronda terminada. Sem prémios desta vez.");
    }
  }

  // Sorteio automático: uma bola a cada DRAW_MS. A liquidação corre no callback, nunca no corpo do efeito.
  useEffect(() => {
    if (phase !== "drawing") return;
    const id = window.setTimeout(() => {
      const next = drawnCount + 1;
      if (next >= balls.length) settle(balls.length);
      else setDrawnCount(next);
    }, DRAW_MS);
    return () => window.clearTimeout(id);
  });

  function buy() {
    if (phase === "drawing") return;
    if (!wallet.debit(total)) {
      setMessage("Saldo insuficiente para estes cartões.");
      return;
    }
    roundSettled.current = false;
    setCards(Array.from({ length: cardCount }, () => generateCard()));
    setBalls(drawBalls(BALLS_PER_ROUND));
    setDrawnCount(0);
    setResults([]);
    setPhase("drawing");
    setMessage(`Boa sorte! Vão sair ${BALLS_PER_ROUND} bolas.`);
  }

  return (
    <div style={styles.root}>
      <div style={styles.header}>
        <h2 style={styles.title}>Bingo</h2>
        <div style={styles.ball} aria-label="Última bola">
          {lastBall === null ? (
            "-"
          ) : (
            <span>
              {columnLetter(lastBall)}
              <br />
              {lastBall}
            </span>
          )}
        </div>
        <span style={styles.counter}>
          Bola {drawnCount} de {phase === "buying" ? BALLS_PER_ROUND : balls.length}
        </span>
      </div>

      <div style={styles.board} aria-label="Bolas sorteadas">
        {LETTERS.map((letter, col) => [
          <span key={letter} style={styles.boardLetter}>
            {letter}
          </span>,
          ...Array.from({ length: 15 }, (_, i) => {
            const n = col * 15 + i + 1;
            return (
              <span key={n} style={drawn.has(n) ? { ...styles.boardCell, ...styles.boardCellOn } : styles.boardCell}>
                {n}
              </span>
            );
          }),
        ])}
      </div>

      {cards.length > 0 && (
        <div style={styles.cards}>
          {cards.map((card, index) => (
            <div key={index} style={styles.card}>
              <div style={styles.cardGrid}>
                {LETTERS.map((letter) => (
                  <span key={letter} style={styles.cardHead}>
                    {letter}
                  </span>
                ))}
                {card.flatMap((row, r) =>
                  row.map((value, c) => (
                    <span
                      key={`${r}-${c}`}
                      style={isMarked(value, drawn) ? { ...styles.cell, ...styles.cellOn } : styles.cell}
                    >
                      {value === FREE ? "★" : value}
                    </span>
                  )),
                )}
              </div>
              <div style={styles.cardFooter}>{describeCard(results[index], completedLines(card, drawn))}</div>
            </div>
          ))}
        </div>
      )}

      <p style={styles.message}>{message}</p>

      <div style={styles.controls}>
        {phase === "drawing" ? (
          <button style={styles.action} onClick={() => settle(balls.length)}>
            Sortear restantes
          </button>
        ) : (
          <>
            <span>Preço:</span>
            {PRICES.map((value) => (
              <button
                key={value}
                style={value === price ? { ...styles.option, ...styles.optionActive } : styles.option}
                onClick={() => setPrice(value)}
              >
                {value}
              </button>
            ))}
            <span>Cartões:</span>
            {CARD_COUNTS.map((value) => (
              <button
                key={value}
                style={value === cardCount ? { ...styles.option, ...styles.optionActive } : styles.option}
                onClick={() => setCardCount(value)}
              >
                {value}
              </button>
            ))}
            <button style={styles.action} onClick={buy}>
              {phase === "done" ? `Nova ronda (${total})` : `Comprar e jogar (${total})`}
            </button>
          </>
        )}
      </div>

      <div style={styles.footer}>
        <span>Saldo: {wallet.balance} créditos</span>
        <span>
          {BALLS_PER_ROUND} de {BALL_COUNT} bolas · 1 linha 2x · 2 linhas 5x · 3+ linhas 20x · Cartão cheio 500x
        </span>
      </div>
    </div>
  );
}