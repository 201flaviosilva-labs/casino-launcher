import type { GameProps } from "@casino/game-contract";
import { useRef, useState } from "react";
import { ThemeProvider } from "styled-components";
import * as S from "./Game.styles.ts";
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
import { theme } from "./styles/index.ts";

const BETS = [10, 20, 50, 100] as const;
const DECKS = 6;
const RESHUFFLE_AT = 52;

type Phase = "betting" | "player" | "done";

function CardView({ card, hidden = false }: { card: Card; hidden?: boolean }) {
  if (hidden) return <S.CardBack aria-label="Carta virada" />;
  const red = card.suit === "♥" || card.suit === "♦";
  return (
    <S.Card $red={red} aria-label={`${card.rank}${card.suit}`}>
      <S.CardCorner>
        {card.rank}
        {card.suit}
      </S.CardCorner>
      <S.CardCenter>{card.suit}</S.CardCenter>
    </S.Card>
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
    <ThemeProvider theme={theme}>
      <S.Root>
        <S.Title>Blackjack</S.Title>

        <S.Seat>
          <S.SeatLabel>
            <span>Dealer</span>
            {dealerCards.length > 0 && (
              <S.Total>{hideHole ? `${dealerValue.total} + ?` : dealerValue.total}</S.Total>
            )}
          </S.SeatLabel>
          <S.Hand>
            {dealerCards.map((card, i) => (
              <CardView key={i} card={card} hidden={hideHole && i === 1} />
            ))}
          </S.Hand>
        </S.Seat>

        <S.Seat>
          <S.SeatLabel>
            <span>{player.name}</span>
            {playerCards.length > 0 && (
              <S.Total>
                {playerValue.soft && playerValue.total < 21
                  ? `${playerValue.total - 10} / ${playerValue.total}`
                  : playerValue.total}
              </S.Total>
            )}
            {stake > 0 && phase !== "betting" && <span>Aposta: {stake}</span>}
          </S.SeatLabel>
          <S.Hand>
            {playerCards.map((card, i) => (
              <CardView key={i} card={card} />
            ))}
          </S.Hand>
        </S.Seat>

        <S.Message>{message}</S.Message>

        <S.Controls>
          {phase === "player" ? (
            <>
              <S.ActionButton onClick={hit}>Pedir carta</S.ActionButton>
              <S.ActionButton $secondary onClick={stand}>
                Ficar
              </S.ActionButton>
              <S.ActionButton
                $secondary
                onClick={doubleDown}
                disabled={playerCards.length !== 2 || wallet.balance < stake}
              >
                Dobrar ({stake})
              </S.ActionButton>
            </>
          ) : (
            <>
              <span>Aposta:</span>
              {BETS.map((value) => (
                <S.BetButton key={value} $active={value === bet} onClick={() => setBet(value)}>
                  {value}
                </S.BetButton>
              ))}
              <S.ActionButton onClick={deal}>
                {phase === "done" ? `Nova mão (${bet})` : `Dar cartas (${bet})`}
              </S.ActionButton>
            </>
          )}
        </S.Controls>

        <S.Footer>
          <span>Saldo: {wallet.balance} créditos</span>
          <span>Blackjack paga 3:2 · Dealer fica em 17 · {DECKS} baralhos</span>
        </S.Footer>
      </S.Root>
    </ThemeProvider>
  );
}