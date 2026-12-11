import styled, { type DefaultTheme } from "styled-components";
import type { Color } from "./rules.ts";

export type CellTone = Color | "neutral";

const toneColor = (theme: DefaultTheme, tone: CellTone): string =>
  tone === "neutral" ? theme.colors.neutral : theme.colors[tone];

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

export const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
`;

export const Title = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.colors.gold};
  letter-spacing: 0.1em;
  text-transform: uppercase;
`;

export const History = styled.div`
  display: flex;
  gap: 0.3rem;
  flex-wrap: wrap;
  flex: 1;
`;

export const HistoryItem = styled.span<{ $color: Color }>`
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: ${({ theme }) => theme.radius.round};
  font-size: 0.75rem;
  font-weight: 700;
  background: ${({ theme, $color }) => toneColor(theme, $color)};
`;

export const Result = styled.div<{ $tone: CellTone; $spinning: boolean }>`
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  border-radius: ${({ theme }) => theme.radius.round};
  font-size: 1.8rem;
  font-weight: 900;
  border: 3px solid ${({ theme }) => theme.colors.gold};
  background: ${({ theme, $tone }) => toneColor(theme, $tone)};
  opacity: ${({ $spinning }) => ($spinning ? 0.4 : 1)};
`;

export const Board = styled.div`
  display: grid;
  grid-template-columns: 48px repeat(12, minmax(0, 1fr));
  gap: 4px;
`;

export const Cell = styled.button<{ $tone: CellTone; $column: string; $row: string }>`
  position: relative;
  min-height: 44px;
  border: 1px solid ${({ theme }) => theme.colors.cellBorder};
  border-radius: ${({ theme }) => theme.radius.cell};
  color: ${({ theme }) => theme.colors.white};
  font-weight: 700;
  cursor: pointer;
  padding: 0.25rem;
  background: ${({ theme, $tone }) => toneColor(theme, $tone)};
  grid-column: ${({ $column }) => $column};
  grid-row: ${({ $row }) => $row};
`;

export const ChipBadge = styled.span`
  position: absolute;
  top: -8px;
  right: -8px;
  min-width: 24px;
  height: 24px;
  padding: 0 4px;
  border-radius: ${({ theme }) => theme.radius.badge};
  background: ${({ theme }) => theme.colors.gold};
  color: ${({ theme }) => theme.colors.goldInk};
  font-size: 0.7rem;
  display: grid;
  place-items: center;
  box-shadow: 0 1px 3px ${({ theme }) => theme.colors.shadow};
`;

export const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

export const Chip = styled.button<{ $active: boolean }>`
  width: 44px;
  height: 44px;
  border-radius: ${({ theme }) => theme.radius.round};
  border: 3px ${({ $active }) => ($active ? "solid" : "dashed")} ${({ theme }) => theme.colors.ink};
  background: ${({ theme, $active }) => ($active ? theme.colors.gold : theme.colors.chip)};
  color: ${({ theme, $active }) => ($active ? theme.colors.goldInk : theme.colors.white)};
  font-weight: 800;
  cursor: pointer;
`;

export const ClearButton = styled.button`
  padding: 0.6rem 1rem;
  border-radius: ${({ theme }) => theme.radius.button};
  border: 1px solid ${({ theme }) => theme.colors.ink};
  background: transparent;
  color: ${({ theme }) => theme.colors.ink};
  cursor: pointer;
`;

export const SpinButton = styled.button`
  padding: 0.7rem 2rem;
  border-radius: ${({ theme }) => theme.radius.button};
  border: none;
  background: ${({ theme }) => theme.colors.red};
  color: ${({ theme }) => theme.colors.white};
  font-weight: 800;
  font-size: 1rem;
  cursor: pointer;
  margin-left: auto;
`;

export const Message = styled.p`
  margin: 0;
  min-height: 1.5em;
`;

export const Footer = styled.div`
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
  opacity: 0.85;
  font-size: 0.85rem;
`;