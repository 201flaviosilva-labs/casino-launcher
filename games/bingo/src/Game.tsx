import type { GameProps } from "@casino/game-contract";
import { useEffect, useMemo, useRef, useState } from "react";
import { ThemeProvider } from "styled-components";
import * as S from "./Game.styles.ts";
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
import { theme } from "./styles/index.ts";

const PRICES = [10, 20, 50] as const;
const CARD_COUNTS = [1, 2, 3, 4] as const;
const BALLS_PER_ROUND = 40;
const DRAW_MS = 300;

type Phase = "buying" | "drawing" | "done";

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
    <ThemeProvider theme={theme}>
      <S.Root>
        <S.Header>
          <S.Title>Bingo</S.Title>
          <S.Ball aria-label="Última bola">
            {lastBall === null ? (
              "-"
            ) : (
              <span>
                {columnLetter(lastBall)}
                <br />
                {lastBall}
              </span>
            )}
          </S.Ball>
          <S.Counter>
            Bola {drawnCount} de {phase === "buying" ? BALLS_PER_ROUND : balls.length}
          </S.Counter>
        </S.Header>

        <S.Board aria-label="Bolas sorteadas">
          {LETTERS.map((letter, col) => [
            <S.BoardLetter key={letter}>{letter}</S.BoardLetter>,
            ...Array.from({ length: 15 }, (_, i) => {
              const n = col * 15 + i + 1;
              return (
                <S.BoardCell key={n} $drawn={drawn.has(n)}>
                  {n}
                </S.BoardCell>
              );
            }),
          ])}
        </S.Board>

        {cards.length > 0 && (
          <S.Cards>
            {cards.map((card, index) => (
              <S.Card key={index}>
                <S.CardGrid>
                  {LETTERS.map((letter) => (
                    <S.CardHead key={letter}>{letter}</S.CardHead>
                  ))}
                  {card.flatMap((row, r) =>
                    row.map((value, c) => (
                      <S.Cell key={`${r}-${c}`} $marked={isMarked(value, drawn)}>
                        {value === FREE ? "★" : value}
                      </S.Cell>
                    )),
                  )}
                </S.CardGrid>
                <S.CardFooter>{describeCard(results[index], completedLines(card, drawn))}</S.CardFooter>
              </S.Card>
            ))}
          </S.Cards>
        )}

        <S.Message>{message}</S.Message>

        <S.Controls>
          {phase === "drawing" ? (
            <S.Action onClick={() => settle(balls.length)}>Sortear restantes</S.Action>
          ) : (
            <>
              <span>Preço:</span>
              {PRICES.map((value) => (
                <S.Option key={value} $active={value === price} onClick={() => setPrice(value)}>
                  {value}
                </S.Option>
              ))}
              <span>Cartões:</span>
              {CARD_COUNTS.map((value) => (
                <S.Option key={value} $active={value === cardCount} onClick={() => setCardCount(value)}>
                  {value}
                </S.Option>
              ))}
              <S.Action onClick={buy}>
                {phase === "done" ? `Nova ronda (${total})` : `Comprar e jogar (${total})`}
              </S.Action>
            </>
          )}
        </S.Controls>

        <S.Footer>
          <span>Saldo: {wallet.balance} créditos</span>
          <span>
            {BALLS_PER_ROUND} de {BALL_COUNT} bolas · 1 linha 2x · 2 linhas 5x · 3+ linhas 20x · Cartão cheio 500x
          </span>
        </S.Footer>
      </S.Root>
    </ThemeProvider>
  );
}