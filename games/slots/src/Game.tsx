import type { GameProps } from "@casino/game-contract";
import { useState } from "react";
import { ThemeProvider } from "styled-components";
import * as S from "./Game.styles.ts";
import { BETS, evaluateSpin, randomSymbol, type SlotSymbol } from "./rules.ts";
import { theme } from "./styles/index.ts";

const SPIN_MS = 600;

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
    <ThemeProvider theme={theme}>
      <S.Root>
        <S.Title>Fruit Slots</S.Title>
        <S.Reels>
          {reels.map((symbol, index) => (
            <S.Reel key={index} $spinning={spinning}>
              {spinning ? "?" : symbol}
            </S.Reel>
          ))}
        </S.Reels>
        <S.Bets>
          {BETS.map((value) => (
            <S.BetButton key={value} $active={value === bet} onClick={() => setBet(value)} disabled={spinning}>
              {value}
            </S.BetButton>
          ))}
        </S.Bets>
        <S.SpinButton onClick={spin} disabled={spinning}>
          {spinning ? "A girar..." : `Girar (${bet})`}
        </S.SpinButton>
        <S.Message>{message}</S.Message>
        <S.Footer>
          <span>Saldo: {wallet.balance} créditos</span>
          <span>3x"7" = 50x · 3 iguais = 10x · 2 iguais = 2x</span>
        </S.Footer>
      </S.Root>
    </ThemeProvider>
  );
}