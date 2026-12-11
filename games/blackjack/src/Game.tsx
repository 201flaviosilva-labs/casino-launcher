import type { GameProps } from "@casino/game-contract";
import { useRef, useState, type CSSProperties } from "react";
import {
  type Card,
  type Outcome,
  createShoe,
  handValue,
  isBlackjack,
  playDealer,
  settleHand,
  shuffle,
} from "./rules.ts";

const BETS = [10, 20, 50, 100] as const;
const DECKS = 6;
const RESHUFFLE_AT = 52;

type Phase = "betting" | "player" | "done";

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
  title: { margin: 0, color: "#e0a800", letterSpacing: "0.1em", textTransform: "uppercase" },
  seat: { display: "flex", flexDirection: "column", gap: "0.5rem" },
  seatLabel: { display: "flex", gap: "0.75rem", alignItems: "baseline", opacity: 0.9 },
  total: {
    padding: "0.1rem 0.6rem",
    borderRadius: 999,
    background: "rgba(0, 0, 0, 0.35)",
    fontWeight: 700,
  },
  hand: { display: "flex", gap: "0.5rem", minHeight: 112, flexWrap: "wrap" },
  card: {
    position: "relative",
    width: 76,
    height: 108,
    borderRadius: 8,
    background: "#fffaf0",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.4)",
    fontWeight: 800,
  },
  cardBack: {
    background: "repeating-linear-gradient(45deg, #7d1f1f, #7d1f1f 6px, #a93226 6px, #a93226 12px)",
    border: "3px solid #fffaf0",
  },
  cardCorner: { position: "absolute", top: 6, left: 8, fontSize: "1rem" },
  cardCenter: { position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: "2rem" },
  controls: { display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" },
  bet: {
    padding: "0.4rem 0.9rem",
    borderRadius: 999,
    border: "1px solid #e0a800",
    background: "transparent",
    color: "#e0a800",
    cursor: "pointer",
  },
  betActive: { background: "#e0a800", color: "#1b0d00" },
  action: {
    padding: "0.65rem 1.4rem",
    borderRadius: 10,
    border: "none",
    background: "#c0392b",
    color: "white",
    fontWeight: 800,
    cursor: "pointer",
  },
  secondary: { background: "#1c1c1c", border: "1px solid #f5f1e6" },
  message: { margin: 0, minHeight: "1.5em", fontSize: "1.05rem" },
  footer: { display: "flex", gap: "1.5rem", flexWrap: "wrap", opacity: 0.85, fontSize: "0.85rem" },
} satisfies Record<string, CSSProperties>;

function CardView({ card, hidden = false }: { card: Card; hidden?: boolean }) {
  if (hidden) return <div style={{ ...styles.card, ...styles.cardBack }} aria-label="Carta virada" />;
  const red = card.suit === "♥" || card.suit === "♦";
  return (
    <div style={{ ...styles.card, color: red ? "#c0392b" : "#1c1c1c" }} aria-label={`${card.rank}${card.suit}`}>
      <span style={styles.cardCorner}>
        {card.rank}
        {card.suit}
      </span>
      <span style={styles.cardCenter}>{card.suit}</span>
    </div>
  );
}

function describeResult(outcome: Outcome, player: Card[], dealer: Card[], returned: number, staked: number): string {
  const p = handValue(player).total;
  const d = handValue(dealer).total;
  switch (outcome) {
    case "blackjack":
      return `Blackjack! Recebe ${returned} créditos.`;
    case "win":
      return d > 21
        ? `O dealer rebentou com ${d}. Recebe ${returned} créditos.`
        : `Ganhou com ${p} contra ${d}. Recebe ${returned} créditos.`;
    case "push":
      return `Empate. A aposta de ${staked} é devolvida.`;
    case "lose":
      if (p > 21) return `Rebentou com ${p}. Perdeu ${staked}.`;
      if (isBlackjack(dealer)) return `O dealer tem blackjack. Perdeu ${staked}.`;
      return `O dealer ganha com ${d} contra ${p}. Perdeu ${staked}.`;
  }
}

export default function BlackjackGame({ player, wallet }: GameProps) {
  const shoeRef = useRef<Card[]>([]);
  const [phase, setPhase] = useState<Phase>("betting");
  const [bet, setBet] = useState<number>(BETS[0]);
  const [stake, setStake] = useState(0);
  const [playerCards, setPlayerCards] = useState<Card[]>([]);
  const [dealerCards, setDealerCards] = useState<Card[]>([]);
  const [message, setMessage] = useState(`Bem-vindo à mesa, ${player.name}. Escolha a aposta.`);

  function draw(): Card {
    if (shoeRef.current.length < RESHUFFLE_AT) {
      shoeRef.current = shuffle(createShoe(DECKS));
    }
    return shoeRef.current.pop()!;
  }

  function finish(playerHand: Card[], dealerHand: Card[], staked: number) {
    const { outcome, returned } = settleHand(playerHand, dealerHand, staked);
    setPlayerCards(playerHand);
    setDealerCards(dealerHand);
    setPhase("done");
    if (returned > 0) wallet.credit(returned);
    setMessage(describeResult(outcome, playerHand, dealerHand, returned, staked));
  }

  function standWith(playerHand: Card[], staked: number) {
    finish(playerHand, playDealer(dealerCards, draw), staked);
  }

  function deal() {
    if (phase === "player") return;
    if (!wallet.debit(bet)) {
      setMessage("Saldo insuficiente para esta aposta.");
      return;
    }
    const first = draw();
    const dealerUp = draw();
    const second = draw();
    const dealerHole = draw();
    const playerHand = [first, second];
    const dealerHand = [dealerUp, dealerHole];
    setStake(bet);
    if (isBlackjack(playerHand) || isBlackjack(dealerHand)) {
      finish(playerHand, dealerHand, bet);
      return;
    }
    setPlayerCards(playerHand);
    setDealerCards(dealerHand);
    setPhase("player");
    setMessage("Pedir carta, ficar ou dobrar?");
  }

  function hit() {
    if (phase !== "player") return;
    const playerHand = [...playerCards, draw()];
    const total = handValue(playerHand).total;
    if (total > 21) {
      finish(playerHand, dealerCards, stake);
      return;
    }
    if (total === 21) {
      standWith(playerHand, stake);
      return;
    }
    setPlayerCards(playerHand);
  }

  function stand() {
    if (phase !== "player") return;
    standWith(playerCards, stake);
  }

  function doubleDown() {
    if (phase !== "player" || playerCards.length !== 2) return;
    if (!wallet.debit(stake)) {
      setMessage("Saldo insuficiente para dobrar.");
      return;
    }
    const doubled = stake * 2;
    setStake(doubled);
    const playerHand = [...playerCards, draw()];
    if (handValue(playerHand).total > 21) {
      finish(playerHand, dealerCards, doubled);
      return;
    }
    standWith(playerHand, doubled);
  }

  const hideHole = phase === "player";
  const playerValue = handValue(playerCards);
  const dealerShown = hideHole ? dealerCards.slice(0, 1) : dealerCards;
  const dealerValue = handValue(dealerShown);

  return (
    <div style={styles.root}>
      <h2 style={styles.title}>Blackjack</h2>

      <div style={styles.seat}>
        <div style={styles.seatLabel}>
          <span>Dealer</span>
          {dealerCards.length > 0 && <span style={styles.total}>{hideHole ? `${dealerValue.total} + ?` : dealerValue.total}</span>}
        </div>
        <div style={styles.hand}>
          {dealerCards.map((card, i) => (
            <CardView key={i} card={card} hidden={hideHole && i === 1} />
          ))}
        </div>
      </div>

      <div style={styles.seat}>
        <div style={styles.seatLabel}>
          <span>{player.name}</span>
          {playerCards.length > 0 && (
            <span style={styles.total}>
              {playerValue.soft && playerValue.total < 21 ? `${playerValue.total - 10} / ${playerValue.total}` : playerValue.total}
            </span>
          )}
          {stake > 0 && phase !== "betting" && <span>Aposta: {stake}</span>}
        </div>
        <div style={styles.hand}>
          {playerCards.map((card, i) => (
            <CardView key={i} card={card} />
          ))}
        </div>
      </div>

      <p style={styles.message}>{message}</p>

      <div style={styles.controls}>
        {phase === "player" ? (
          <>
            <button style={styles.action} onClick={hit}>
              Pedir carta
            </button>
            <button style={{ ...styles.action, ...styles.secondary }} onClick={stand}>
              Ficar
            </button>
            <button
              style={{ ...styles.action, ...styles.secondary }}
              onClick={doubleDown}
              disabled={playerCards.length !== 2 || wallet.balance < stake}
            >
              Dobrar ({stake})
            </button>
          </>
        ) : (
          <>
            <span>Aposta:</span>
            {BETS.map((value) => (
              <button
                key={value}
                style={value === bet ? { ...styles.bet, ...styles.betActive } : styles.bet}
                onClick={() => setBet(value)}
              >
                {value}
              </button>
            ))}
            <button style={styles.action} onClick={deal}>
              {phase === "done" ? `Nova mão (${bet})` : `Dar cartas (${bet})`}
            </button>
          </>
        )}
      </div>

      <div style={styles.footer}>
        <span>Saldo: {wallet.balance} créditos</span>
        <span>Blackjack paga 3:2 · Dealer fica em 17 · {DECKS} baralhos</span>
      </div>
    </div>
  );
}