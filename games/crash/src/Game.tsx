import type { GameProps } from "@casino/game-contract";
import { useEffect, useRef, useState } from "react";
import { ThemeProvider } from "styled-components";
import * as S from "./Game.styles.ts";
import {
  GROWTH_PER_MS,
  MAX_MULTIPLIER,
  MIN_CASHOUT,
  RTP,
  generateCrashPoint,
  multiplierAt,
  parseTarget,
  settleRound,
  timeToReach,
} from "./rules.ts";
import { theme } from "./styles/index.ts";

type Phase = "betting" | "running" | "crashed";

interface Round {
  stake: number;
  crashPoint: number;
  startedAt: number;
  target: number | null;
  cashedAt: number | null;
}

const BETS = [10, 20, 50, 100] as const;
const HISTORY_SIZE = 12;
const CHART_W = 400;
const CHART_H = 220;

const formatX = (m: number) => `${m.toFixed(2)}x`;

/** Curva m(t) = e^(k·t) desde 1,00x até ao multiplicador atual, em coordenadas do SVG. */
function curvePaths(m: number): { line: string; area: string; tip: readonly [number, number] } {
  const tEnd = timeToReach(m);
  const xMax = Math.max(tEnd, timeToReach(2));
  const yMax = Math.max(m, 2);
  const points = Array.from({ length: 41 }, (_, i) => {
    const t = (tEnd * i) / 40;
    const y = Math.exp(GROWTH_PER_MS * t);
    return [(t / xMax) * (CHART_W - 16) + 8, CHART_H - 8 - ((y - 1) / (yMax - 1)) * (CHART_H - 40)] as const;
  });
  const line = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const tip = points[points.length - 1];
  const area = `${line} L${tip[0].toFixed(1)},${CHART_H} L8,${CHART_H} Z`;
  return { line, area, tip };
}

export default function CrashGame({ player, wallet }: GameProps) {
  const [phase, setPhase] = useState<Phase>("betting");
  const [bet, setBet] = useState<number>(BETS[0]);
  const [autoText, setAutoText] = useState("2.00");
  const [multiplier, setMultiplier] = useState(1);
  const [cashedAt, setCashedAt] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [message, setMessage] = useState(`Aposte, ${player.name}, e retire antes de o foguete rebentar.`);
  const [tone, setTone] = useState<S.Tone>("neutral");
  const roundRef = useRef<Round | null>(null);

  function cashOut(at: number) {
    const round = roundRef.current;
    if (!round || round.cashedAt !== null || at < MIN_CASHOUT || at > round.crashPoint) return;
    const { won, returned } = settleRound(round.stake, at, round.crashPoint);
    if (!won) return;
    round.cashedAt = at;
    wallet.credit(returned);
    setCashedAt(at);
    setTone("win");
    setMessage(`Retirou em ${formatX(at)} e recebe ${returned} créditos.`);
  }

  function crash() {
    const round = roundRef.current;
    if (!round) return;
    setMultiplier(round.crashPoint);
    setPhase("crashed");
    setHistory((prev) => [round.crashPoint, ...prev].slice(0, HISTORY_SIZE));
    if (round.cashedAt === null) {
      setTone("lose");
      setMessage(`Rebentou em ${formatX(round.crashPoint)}. Perdeu ${round.stake}.`);
    }
  }

  // Animação da ronda: a cada frame calcula o multiplicador pelo tempo decorrido.
  // Retirada automática e rebentamento são tratados aqui, uma única vez por ronda.
  useEffect(() => {
    if (phase !== "running") return;
    let frame = 0;
    const tick = () => {
      const round = roundRef.current;
      if (!round) return;
      const m = multiplierAt(performance.now() - round.startedAt);
      if (round.target !== null && round.cashedAt === null && m >= round.target && round.target <= round.crashPoint) {
        cashOut(round.target);
      }
      if (m >= round.crashPoint) {
        crash();
        return;
      }
      setMultiplier(m);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  function start() {
    if (phase === "running") return;
    const trimmed = autoText.trim();
    const target = trimmed === "" ? null : parseTarget(trimmed);
    if (trimmed !== "" && target === null) {
      setTone("lose");
      setMessage(`A retirada automática tem de estar entre ${formatX(MIN_CASHOUT)} e ${formatX(MAX_MULTIPLIER)}.`);
      return;
    }
    if (!wallet.debit(bet)) {
      setTone("lose");
      setMessage("Saldo insuficiente para esta aposta.");
      return;
    }
    roundRef.current = {
      stake: bet,
      crashPoint: generateCrashPoint(),
      startedAt: performance.now(),
      target,
      cashedAt: null,
    };
    setMultiplier(1);
    setCashedAt(null);
    setTone("neutral");
    setMessage(
      target === null
        ? "A subir... carregue em Retirar antes de rebentar."
        : `A subir... retirada automática em ${formatX(target)}.`,
    );
    setPhase("running");
  }

  const screenTone: S.Tone = cashedAt !== null ? "win" : phase === "crashed" ? "lose" : "neutral";
  const { line, area, tip } = curvePaths(multiplier);
  const potential = Math.floor((bet * Math.round(multiplier * 100)) / 100);

  return (
    <ThemeProvider theme={theme}>
      <S.Root>
        <S.Header>
          <S.Title>Crash</S.Title>
          <S.History aria-label="Últimos rebentamentos">
            {history.map((value, index) => (
              <S.HistoryChip key={index} $high={value >= 2}>
                {formatX(value)}
              </S.HistoryChip>
            ))}
          </S.History>
        </S.Header>

        <S.Screen>
          <S.Chart viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none" aria-hidden="true">
            {[0.25, 0.5, 0.75].map((f) => (
              <S.GridLine key={f} x1={0} x2={CHART_W} y1={CHART_H * f} y2={CHART_H * f} />
            ))}
            {phase !== "betting" && (
              <>
                <S.CurveArea d={area} $tone={screenTone} />
                <S.Curve d={line} $tone={screenTone} />
                <S.Rocket cx={tip[0]} cy={tip[1]} r={6} $tone={screenTone} />
              </>
            )}
          </S.Chart>
          <S.Multiplier $tone={screenTone} $running={phase === "running"}>
            {formatX(multiplier)}
          </S.Multiplier>
          <S.Status>
            {phase === "betting" && "Pronto para a próxima ronda"}
            {phase === "running" && (cashedAt !== null ? `Retirou em ${formatX(cashedAt)}` : "A subir...")}
            {phase === "crashed" && "Rebentou!"}
          </S.Status>
        </S.Screen>

        <S.Message $tone={tone}>{message}</S.Message>

        <S.Controls>
          {phase === "running" ? (
            <S.ActionButton
              $variant="cashout"
              onClick={() => cashOut(multiplier)}
              disabled={cashedAt !== null || multiplier < MIN_CASHOUT}
            >
              {cashedAt !== null ? `Retirado em ${formatX(cashedAt)}` : `Retirar ${potential}`}
            </S.ActionButton>
          ) : (
            <>
              <S.Group>
                <S.GroupLabel>Aposta</S.GroupLabel>
                <S.Bets>
                  {BETS.map((value) => (
                    <S.BetButton key={value} $active={value === bet} onClick={() => setBet(value)}>
                      {value}
                    </S.BetButton>
                  ))}
                </S.Bets>
              </S.Group>
              <S.Group>
                <S.GroupLabel>Retirada automática (vazio = manual)</S.GroupLabel>
                <S.Input
                  value={autoText}
                  onChange={(event) => setAutoText(event.target.value)}
                  inputMode="decimal"
                  placeholder="ex.: 2.00"
                  aria-label="Multiplicador de retirada automática"
                />
              </S.Group>
              <S.ActionButton $variant="bet" onClick={start}>
                Apostar ({bet})
              </S.ActionButton>
            </>
          )}
        </S.Controls>

        <S.Footer>
          <span>Saldo: {wallet.balance} créditos</span>
          <span>
            Retire antes de rebentar · retorno teórico {Math.round(RTP * 100)}% para qualquer alvo · máximo{" "}
            {formatX(MAX_MULTIPLIER)}
          </span>
        </S.Footer>
      </S.Root>
    </ThemeProvider>
  );
}