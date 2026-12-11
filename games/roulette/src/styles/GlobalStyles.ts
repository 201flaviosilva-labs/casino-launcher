import { createGlobalStyle } from "styled-components";

// Só para o modo standalone (main.tsx); nunca renderizar dentro do Game.tsx.
export const GlobalStyles = createGlobalStyle`
  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    background: ${({ theme }) => theme.colors.page};
  }
`;