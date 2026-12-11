import type { GameProps } from "@casino/game-contract";
import { useEffect, useRef, useState } from "react";
import { ThemeProvider } from "styled-components";
import { Die } from "./Die.tsx";
import * as S from "./Game.styles.ts";
import { FACES, type Face, PAYOUT_MULTIPLIER, RTP, rollDie, settleRoll } from "./rules.ts";
import { theme } from "./styles/index.ts";

const BETS = [10, 20, 50, 100] as const;
const ROLL_MS = 900;
const TICK_MS = 80;
const HISTORY_SIZE = 10;

export default function RollTheDiceGame({ player, wallet }: GameProps) {
  const [pick, setPick] = useState<Face>(6);
  const [bet, setBet] = useState<number>(BETS[0]);
  const [face, setFace] = useState<Face>(1);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState<Face[]>([]);
  const [message, setMessage] = useState(`Escolha um número, ${player.name}, e lance o dado.`);
  const [tone, setTone] = useState<S.Tone>("neutral");
  const intervalRef = useRef<number | undefined>(undefined);
  const timeoutRef = useRef<number | undefined>(undefined);

  // Cancela a animação se o jogador sair do jogo a meio de um lançamento.
  useEffect(
    () => () => {
      window.clearInterval(intervalRef.current);
      window.clearTimeout(timeoutRef.current);
    },
    [],
  );

  function roll() {
    if (rolling) return;
    if (!wallet.debit(bet)) {
      setTone("lose");
      setMessage("Saldo insuficiente para esta aposta.");
      return;
    }
    const chosen = pick;
    const staked = bet;
    const result = rollDie();
    setRolling(true);
    setTone("neutral");
    setMessage("A lançar o dado...");
    intervalRef.current = window.setInterval(() => setFace(rollDie()), TICK_MS);
    timeoutRef.current = window.setTimeout(() => {
      window.clearInterval(intervalRef.current);
      const { won, returned } = settleRoll(chosen, result, staked);
      setFace(result);
      setRolling(false);
      setHistory((prev) => [result, ...prev].slice(0, HISTORY_SIZE));
      if (won) {
        wallet.credit(returned);
        setTone("win");
        setMessage(`Saiu ${result}! Acertou e recebe ${returned} créditos.`);
      } else {
        setTone("lose");
        setMessage(`Saiu ${result}. Tinha escolhido ${chosen} e perdeu ${staked}.`);
      }
    }, ROLL_MS);
  }

  return (
    <ThemeProvider theme={theme}>
      <S.Root>
        <S.Title>Role the Dice</S.Title>

        <S.Stage>
          <Die face={face} size={120} rolling={rolling} />
          {history.length > 0 && (
            <S.History aria-label="Últimos lançamentos">
              {history.map((value, index) => (
                <Die key={index} face={value} size={28} />
              ))}
            </S.History>
          )}
        </S.Stage>

        <S.Message $tone={tone}>{message}</S.Message>

        <S.SectionLabel>Escolha o número</S.SectionLabel>
        <S.Picks>
          {FACES.map((value) => (
            <S.PickButton
              key={value}
              $active={value === pick}
              aria-pressed={value === pick}
              onClick={() => setPick(value)}
              disabled={rolling}
            >
              <Die face={value} size={44} />
              <S.PickLabel>
                {value}
              </S.PickLabel>
            </S.PickButton>
          ))}
        </S.Picks>

        <S.Controls>
          <span>Aposta:</span>
          {BETS.map((value) => (
            <S.BetButton key={value} $active={value === bet} onClick={() => setBet(value)} disabled={rolling}>
              {value}
            </S.BetButton>
          ))}
          <S.RollButton onClick={roll} disabled={rolling}>
            {rolling ? "A lançar..." : `Lançar (${bet})`}
          </S.RollButton>
        </S.Controls>

        <S.Footer>
          <span>Saldo: {wallet.balance} créditos</span>
          <span>
            Acertar paga {PAYOUT_MULTIPLIER.toLocaleString("pt-PT")}x a aposta · retorno teórico {Math.round(RTP * 100)}%
          </span>
        </S.Footer>
      </S.Root>
    </ThemeProvider>
  );
}