import { createGlobalStyle } from "styled-components";

// Só para o shell standalone (main.tsx); o Game.tsx nunca renderiza estilos globais.
export const GlobalStyles = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    background: ${({ theme }) => theme.colors.page};
  }
`;