import styled, { css } from "styled-components";

export type CellState = "idle" | "marked" | "missed";

export const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.5rem;
  border-radius: ${({ theme }) => theme.radius.xl};
  background: radial-gradient(circle at top, ${({ theme }) => theme.colors.bgTop}, ${({ theme }) => theme.colors.bgBottom});
  border: 2px solid ${({ theme }) => theme.colors.gold};
  color: ${({ theme }) => theme.colors.ink};
  font-family: ${({ theme }) => theme.typography.fontFamily};
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;
  flex-wrap: wrap;
`;

export const Title = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.colors.gold};
  letter-spacing: 0.1em;
  text-transform: uppercase;
`;

export const Ball = styled.div`
  display: grid;
  place-items: center;
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, ${({ theme }) => theme.colors.cardBg}, ${({ theme }) => theme.colors.gold});
  color: ${({ theme }) => theme.colors.goldInk};
  font-weight: 900;
  line-height: 1.1;
  text-align: center;
  box-shadow: ${({ theme }) => theme.shadows.ball};
`;

export const Counter = styled.span`
  opacity: 0.85;
`;

export const ModeBadge = styled.span`
  padding: 0.2rem 0.7rem;
  border-radius: ${({ theme }) => theme.radius.pill};
  border: 1px solid ${({ theme }) => theme.colors.gold};
  color: ${({ theme }) => theme.colors.gold};
  font-size: 0.8rem;
  font-weight: 700;
`;

export const Board = styled.div`
  display: grid;
  grid-template-columns: 28px repeat(15, minmax(0, 1fr));
  gap: 3px;
  font-size: 0.7rem;
`;

export const BoardLetter = styled.span`
  display: grid;
  place-items: center;
  font-weight: 900;
  color: ${({ theme }) => theme.colors.gold};
`;

export const BoardCell = styled.span<{ $drawn: boolean }>`
  display: grid;
  place-items: center;
  height: 22px;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ $drawn, theme }) => ($drawn ? theme.colors.gold : theme.colors.boardCell)};
  color: ${({ $drawn, theme }) => ($drawn ? theme.colors.goldInk : "inherit")};
  font-weight: ${({ $drawn }) => ($drawn ? 800 : 400)};
`;

export const Cards = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 1rem;
`;

export const Card = styled.div`
  padding: 0.6rem;
  border-radius: ${({ theme }) => theme.radius.card};
  background: ${({ theme }) => theme.colors.cardBg};
  color: ${({ theme }) => theme.colors.cardInk};
`;

export const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 3px;
`;

export const CardHead = styled.span`
  text-align: center;
  font-weight: 900;
  color: ${({ theme }) => theme.colors.cardHead};
`;

export const Cell = styled.button<{ $state: CellState; $clickable: boolean }>`
  display: grid;
  place-items: center;
  height: 30px;
  padding: 0;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 1px solid ${({ theme }) => theme.colors.cellBorder};
  background: transparent;
  color: ${({ theme }) => theme.colors.cardInk};
  font: inherit;
  font-weight: 700;
  cursor: ${({ $clickable }) => ($clickable ? "pointer" : "default")};

  &:disabled {
    opacity: 1;
  }

  ${({ $state, theme }) =>
    $state === "marked" &&
    css`
      background: ${theme.colors.marked};
      border-color: ${theme.colors.marked};
      color: white;
    `}

  ${({ $state, theme }) =>
    $state === "missed" &&
    css`
      background: ${theme.colors.goldSoft};
      border: 2px dashed ${theme.colors.gold};
    `}

  ${({ $state, $clickable, theme }) =>
    $clickable &&
    $state === "idle" &&
    css`
      &:hover {
        background: ${theme.colors.cellHover};
      }
    `}
`;

export const CardFooter = styled.div`
  margin-top: 0.4rem;
  font-size: 0.8rem;
  font-weight: 700;
  text-align: center;
`;

export const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
`;

export const Option = styled.button<{ $active: boolean }>`
  padding: 0.4rem 0.9rem;
  border-radius: ${({ theme }) => theme.radius.pill};
  border: 1px solid ${({ theme }) => theme.colors.gold};
  background: ${({ $active, theme }) => ($active ? theme.colors.gold : "transparent")};
  color: ${({ $active, theme }) => ($active ? theme.colors.goldInk : theme.colors.gold)};
  cursor: pointer;
`;

export const Action = styled.button`
  padding: 0.65rem 1.4rem;
  border-radius: ${({ theme }) => theme.radius.lg};
  border: none;
  background: ${({ theme }) => theme.colors.action};
  color: white;
  font-weight: 800;
  cursor: pointer;
`;

export const Message = styled.p`
  margin: 0;
  min-height: 1.5em;
  font-size: 1.05rem;
`;

export const Footer = styled.div`
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
  opacity: 0.85;
  font-size: 0.85rem;
`;