import { createGlobalStyle } from "styled-components";

// Só para a shell standalone (main.tsx); nunca renderizado dentro do launcher.
export const GlobalStyles = createGlobalStyle`
  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    background: ${({ theme }) => theme.colors.page};
  }
`;