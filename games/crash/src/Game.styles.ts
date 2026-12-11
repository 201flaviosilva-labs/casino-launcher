import styled, { css, keyframes } from "styled-components";

export type Tone = "neutral" | "win" | "lose";

const pulse = keyframes`
  0% { transform: translate(-50%, -50%) scale(1); }
  50% { transform: translate(-50%, -50%) scale(1.05); }
  100% { transform: translate(-50%, -50%) scale(1); }
`;

const toneColor = (tone: Tone) =>
  ({ theme }: { theme: { colors: { gold: string; win: string; lose: string } } }) =>
    tone === "win" ? theme.colors.win : tone === "lose" ? theme.colors.lose : theme.colors.gold;

export const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.5rem;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: radial-gradient(circle at top, ${({ theme }) => theme.colors.bgTop}, ${({ theme }) => theme.colors.bgBottom});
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
  gap: 0.35rem;
  flex-wrap: wrap;
`;

export const HistoryChip = styled.span<{ $high: boolean }>`
  padding: 0.15rem 0.55rem;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-family: ${({ theme }) => theme.typography.mono};
  font-size: 0.75rem;
  font-weight: 700;
  color: ${({ $high, theme }) => ($high ? theme.colors.win : theme.colors.lose)};
  background: ${({ $high, theme }) => ($high ? theme.colors.winSoft : theme.colors.loseSoft)};
`;

export const Screen = styled.div`
  position: relative;
  height: 260px;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 1px solid ${({ theme }) => theme.colors.line};
  background: ${({ theme }) => theme.colors.screen};
  overflow: hidden;
`;

export const Chart = styled.svg`
  display: block;
  width: 100%;
  height: 100%;
`;

export const GridLine = styled.line`
  stroke: ${({ theme }) => theme.colors.grid};
  stroke-width: 1;
`;

export const CurveArea = styled.path<{ $tone: Tone }>`
  fill: ${({ $tone, theme }) =>
    $tone === "win" ? theme.colors.winSoft : $tone === "lose" ? theme.colors.loseSoft : theme.colors.neutralSoft};
  stroke: none;
`;

export const Curve = styled.path<{ $tone: Tone }>`
  fill: none;
  stroke: ${({ $tone }) => toneColor($tone)};
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
`;

export const Rocket = styled.circle<{ $tone: Tone }>`
  fill: ${({ $tone }) => toneColor($tone)};
`;

export const Multiplier = styled.div<{ $tone: Tone; $running: boolean }>`
  position: absolute;
  top: 45%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-family: ${({ theme }) => theme.typography.mono};
  font-size: 3.5rem;
  font-weight: 900;
  color: ${({ $tone }) => toneColor($tone)};
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.6);
  ${({ $running }) =>
    $running &&
    css`
      animation: ${pulse} 1s ease-in-out infinite;
    `}
`;

export const Status = styled.div`
  position: absolute;
  bottom: 14px;
  width: 100%;
  text-align: center;
  font-weight: 700;
  opacity: 0.9;
`;

export const Message = styled.p<{ $tone: Tone }>`
  margin: 0;
  min-height: 1.5em;
  font-size: 1.05rem;
  font-weight: ${({ $tone }) => ($tone === "neutral" ? 400 : 700)};
  color: ${({ $tone, theme }) =>
    $tone === "win" ? theme.colors.win : $tone === "lose" ? theme.colors.lose : theme.colors.ink};
`;

export const Controls = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

export const Group = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

export const GroupLabel = styled.span`
  font-size: 0.8rem;
  opacity: 0.85;
`;

export const Bets = styled.div`
  display: flex;
  gap: 0.4rem;
`;

export const BetButton = styled.button<{ $active: boolean }>`
  padding: 0.45rem 0.9rem;
  border-radius: ${({ theme }) => theme.radius.pill};
  border: 1px solid ${({ theme }) => theme.colors.gold};
  background: ${({ $active, theme }) => ($active ? theme.colors.gold : "transparent")};
  color: ${({ $active, theme }) => ($active ? theme.colors.goldInk : theme.colors.gold)};
  cursor: pointer;
`;

export const Input = styled.input`
  width: 150px;
  padding: 0.5rem 0.7rem;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 1px solid ${({ theme }) => theme.colors.line};
  background: ${({ theme }) => theme.colors.inputBg};
  color: ${({ theme }) => theme.colors.ink};
  font: inherit;

  &::placeholder {
    color: ${({ theme }) => theme.colors.ink};
    opacity: 0.5;
  }
`;

export const ActionButton = styled.button<{ $variant: "bet" | "cashout" }>`
  margin-left: auto;
  min-width: 190px;
  padding: 0.8rem 1.6rem;
  border-radius: ${({ theme }) => theme.radius.md};
  border: none;
  background: ${({ $variant, theme }) => ($variant === "cashout" ? theme.colors.win : theme.colors.lose)};
  color: white;
  font-size: 1.05rem;
  font-weight: 800;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

export const Footer = styled.div`
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
  opacity: 0.85;
  font-size: 0.85rem;
`;