import styled, { css } from "styled-components";

export const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.5rem;
  border-radius: ${({ theme }) => theme.radius.panel};
  background: radial-gradient(
    circle at top,
    ${({ theme }) => theme.colors.feltLight},
    ${({ theme }) => theme.colors.feltDark}
  );
  border: 2px solid ${({ theme }) => theme.colors.gold};
  color: ${({ theme }) => theme.colors.ink};
  font-family: ${({ theme }) => theme.typography.fontFamily};
`;

export const Title = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.colors.gold};
  letter-spacing: 0.1em;
  text-transform: uppercase;
`;

export const Seat = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const SeatLabel = styled.div`
  display: flex;
  gap: 0.75rem;
  align-items: baseline;
  opacity: 0.9;
`;

export const Total = styled.span`
  padding: 0.1rem 0.6rem;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.shade};
  font-weight: 700;
`;

export const Hand = styled.div`
  display: flex;
  gap: 0.5rem;
  min-height: 112px;
  flex-wrap: wrap;
`;

const cardBase = css`
  position: relative;
  width: 76px;
  height: 108px;
  border-radius: ${({ theme }) => theme.radius.card};
  background: ${({ theme }) => theme.colors.cardFace};
  box-shadow: ${({ theme }) => theme.shadows.card};
  font-weight: 800;
`;

export const Card = styled.div<{ $red: boolean }>`
  ${cardBase};
  color: ${({ theme, $red }) => ($red ? theme.colors.red : theme.colors.dark)};
`;

export const CardBack = styled.div`
  ${cardBase};
  background: repeating-linear-gradient(
    45deg,
    ${({ theme }) => theme.colors.cardBackA},
    ${({ theme }) => theme.colors.cardBackA} 6px,
    ${({ theme }) => theme.colors.cardBackB} 6px,
    ${({ theme }) => theme.colors.cardBackB} 12px
  );
  border: 3px solid ${({ theme }) => theme.colors.cardFace};
`;

export const CardCorner = styled.span`
  position: absolute;
  top: 6px;
  left: 8px;
  font-size: 1rem;
`;

export const CardCenter = styled.span`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 2rem;
`;

export const Message = styled.p`
  margin: 0;
  min-height: 1.5em;
  font-size: 1.05rem;
`;

export const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
`;

export const BetButton = styled.button<{ $active: boolean }>`
  padding: 0.4rem 0.9rem;
  border-radius: ${({ theme }) => theme.radius.pill};
  border: 1px solid ${({ theme }) => theme.colors.gold};
  background: ${({ theme, $active }) => ($active ? theme.colors.gold : "transparent")};
  color: ${({ theme, $active }) => ($active ? theme.colors.goldInk : theme.colors.gold)};
  cursor: pointer;
`;

export const ActionButton = styled.button<{ $secondary?: boolean }>`
  padding: 0.65rem 1.4rem;
  border-radius: ${({ theme }) => theme.radius.button};
  border: none;
  background: ${({ theme }) => theme.colors.red};
  color: ${({ theme }) => theme.colors.white};
  font-weight: 800;
  cursor: pointer;

  ${({ theme, $secondary }) =>
    $secondary &&
    css`
      background: ${theme.colors.dark};
      border: 1px solid ${theme.colors.ink};
    `}
`;

export const Footer = styled.div`
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
  opacity: 0.85;
  font-size: 0.85rem;
`;