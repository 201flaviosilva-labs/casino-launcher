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
  effectiveMarks,
  generateCard,
  isMarked,
  missedNumbers,
  settleCard,
  toggleMark,
} from "./rules.ts";
import { theme } from "./styles/index.ts";

type Mode = "auto" | "manual";
type Phase = "buying" | "drawing" | "checking" | "done";

const PRICES = [10, 20, 50] as const;
const CARD_COUNTS = [1, 2, 3, 4] as const;
const BALLS_PER_ROUND = 40;
/** No manual as bolas saem mais devagar, para dar tempo de procurar e marcar. */
const DRAW_MS: Record<Mode, number> = { auto: 300, manual: 1500 };

function describeCard(result: CardResult | undefined, liveLines: number, missed: number): string {
  const missedText = missed > 0 ? ` · ${missed} por marcar` : "";
  if (!result) return liveLines === 1 ? "1 linha" : `${liveLines} linhas`;
  if (result.full) return `Cartão cheio! ${result.returned} créditos${missedText}`;
  if (result.returned > 0) return `${result.lines} linha(s) — ${result.returned} créditos${missedText}`;
  return `Sem prémio${missedText}`;
}

export default function BingoGame({ player, wallet }: GameProps) {
  const [mode, setMode] = useState<Mode>("auto");
  const [phase, setPhase] = useState<Phase>("buying");
  const [price, setPrice] = useState<number>(PRICES[0]);
  const [cardCount, setCardCount] = useState<number>(CARD_COUNTS[1]);
  const [cards, setCards] = useState<BingoCard[]>([]);
  const [marks, setMarks] = useState<ReadonlySet<number>[]>([]);
  const [balls, setBalls] = useState<number[]>([]);
  const [drawnCount, setDrawnCount] = useState(0);
  const [results, setResults] = useState<CardResult[]>([]);
  const [message, setMessage] = useState(`Olá ${player.name}! Escolha o modo, o preço e quantos cartões quer.`);
  const roundSettled = useRef(true);

  const drawn = useMemo(() => new Set(balls.slice(0, drawnCount)), [balls, drawnCount]);
  const lastBall = drawnCount > 0 ? balls[drawnCount - 1] : null;
  const total = price * cardCount;
  const playing = phase === "drawing" || phase === "checking";
  const canMark = mode === "manual" && playing;

  function settle() {
    if (roundSettled.current) return;
    roundSettled.current = true;
    const finalDrawn = new Set(balls);
    const roundResults = cards.map((card, i) =>
      settleCard(card, mode === "auto" ? finalDrawn : effectiveMarks(marks[i], finalDrawn), price),
    );
    const returned = roundResults.reduce((sum, r) => sum + r.returned, 0);
    const missed =
      mode === "manual" ? cards.reduce((sum, card, i) => sum + missedNumbers(card, marks[i], finalDrawn).length, 0) : 0;
    const missedText = missed > 0 ? ` Ficaram ${missed} número(s) por marcar.` : "";
    setDrawnCount(balls.length);
    setResults(roundResults);
    setPhase("done");
    if (returned > 0) {
      wallet.credit(returned);
      setMessage(`Ronda terminada. Recebe ${returned} créditos (gastou ${price * cards.length}).${missedText}`);
    } else {
      setMessage(`Ronda terminada. Sem prémios desta vez.${missedText}`);
    }
  }

  function finishDraw() {
    setDrawnCount(balls.length);
    if (mode === "auto") {
      settle();
      return;
    }
    setPhase("checking");
    setMessage("Já saíram todas as bolas. Marque o que faltar e carregue em Conferir cartões.");
  }

  // Sorteio: uma bola a cada DRAW_MS[mode]. A liquidação corre no callback, nunca no corpo do efeito.
  useEffect(() => {
    if (phase !== "drawing") return;
    const id = window.setTimeout(() => {
      const next = drawnCount + 1;
      if (next < balls.length) setDrawnCount(next);
      else finishDraw();
    }, DRAW_MS[mode]);
    return () => window.clearTimeout(id);
  });

  function buy() {
    if (playing) return;
    if (!wallet.debit(total)) {
      setMessage("Saldo insuficiente para estes cartões.");
      return;
    }
    const newCards = Array.from({ length: cardCount }, () => generateCard());
    roundSettled.current = false;
    setCards(newCards);
    setMarks(newCards.map(() => new Set<number>()));
    setBalls(drawBalls(BALLS_PER_ROUND));
    setDrawnCount(0);
    setResults([]);
    setPhase("drawing");
    setMessage(
      mode === "auto"
        ? `Boa sorte! Vão sair ${BALLS_PER_ROUND} bolas.`
        : "Modo manual: clique nos números dos seus cartões quando saírem. Só conta o que marcar.",
    );
  }

  function onCellClick(cardIndex: number, value: number) {
    if (!canMark) return;
    const result = toggleMark(marks[cardIndex], cards[cardIndex], value, drawn);
    if (result.error === "not-drawn") {
      setMessage(`O ${value} ainda não saiu.`);
      return;
    }
    if (result.error) return;
    setMarks((prev) => prev.map((m, i) => (i === cardIndex ? result.marks : m)));
  }

  function cellState(cardIndex: number, value: number): S.CellState {
    if (value === FREE) return "marked";
    if (mode === "auto") return isMarked(value, drawn) ? "marked" : "idle";
    if (marks[cardIndex].has(value)) return "marked";
    return phase === "done" && drawn.has(value) ? "missed" : "idle";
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
          {phase !== "buying" && <S.ModeBadge>{mode === "auto" ? "Automático" : "Manual"}</S.ModeBadge>}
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
            {cards.map((card, index) => {
              const counted = mode === "auto" ? drawn : marks[index];
              const missed = mode === "manual" && phase === "done" ? missedNumbers(card, marks[index], drawn).length : 0;
              return (
                <S.Card key={index}>
                  <S.CardGrid>
                    {LETTERS.map((letter) => (
                      <S.CardHead key={letter}>{letter}</S.CardHead>
                    ))}
                    {card.flatMap((row, r) =>
                      row.map((value, c) => {
                        const clickable = canMark && value !== FREE;
                        const state = cellState(index, value);
                        return (
                          <S.Cell
                            key={`${r}-${c}`}
                            type="button"
                            $state={state}
                            $clickable={clickable}
                            disabled={!clickable}
                            aria-pressed={state === "marked"}
                            onClick={() => onCellClick(index, value)}
                          >
                            {value === FREE ? "★" : value}
                          </S.Cell>
                        );
                      }),
                    )}
                  </S.CardGrid>
                  <S.CardFooter>{describeCard(results[index], completedLines(card, counted), missed)}</S.CardFooter>
                </S.Card>
              );
            })}
          </S.Cards>
        )}

        <S.Message>{message}</S.Message>

        <S.Controls>
          {playing ? (
            <>
              {phase === "drawing" && <S.Action onClick={finishDraw}>Sortear restantes</S.Action>}
              {phase === "checking" && <S.Action onClick={settle}>Conferir cartões</S.Action>}
            </>
          ) : (
            <>
              <span>Modo:</span>
              <S.Option $active={mode === "auto"} onClick={() => setMode("auto")}>
                Automático
              </S.Option>
              <S.Option $active={mode === "manual"} onClick={() => setMode("manual")}>
                Manual
              </S.Option>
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
          {mode === "manual" && <span>Manual: só conta o que marcar</span>}
        </S.Footer>
      </S.Root>
    </ThemeProvider>
  );
}