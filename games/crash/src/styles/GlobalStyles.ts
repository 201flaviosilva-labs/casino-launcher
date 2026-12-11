import { createGlobalStyle } from "styled-components";

// Só para a shell standalone (main.tsx). Nunca usar dentro de Game.tsx.
export const GlobalStyles = createGlobalStyle`
  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    background: ${({ theme }) => theme.colors.page};
    font-family: ${({ theme }) => theme.typography.fontFamily};
  }
`;