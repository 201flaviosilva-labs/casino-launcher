import type { GameWallet } from "@casino/game-contract";
import { StrictMode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import styled, { ThemeProvider } from "styled-components";
import SlotsGame from "./Game.tsx";
import { GlobalStyles, theme } from "./styles/index.ts";

const StandaloneFrame = styled.div`
  max-width: 640px;
  margin: 2rem auto;
`;

// Shell mínima para desenvolver o jogo isolado, sem o launcher.
function Standalone() {
  const balanceRef = useRef(1000);
  const [balance, setBalanceState] = useState(1000);
  const setBalance = (value: number) => {
    balanceRef.current = value;
    setBalanceState(value);
  };

  const wallet: GameWallet = {
    balance,
    debit: (amount) => {
      if (amount <= 0 || amount > balanceRef.current) return false;
      setBalance(balanceRef.current - amount);
      return true;
    },
    credit: (amount) => {
      if (amount > 0) setBalance(balanceRef.current + amount);
    },
  };

  return (
    <StandaloneFrame>
      <SlotsGame player={{ name: "Dev" }} wallet={wallet} onExit={() => undefined} />
    </StandaloneFrame>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <Standalone />
    </ThemeProvider>
  </StrictMode>,
);