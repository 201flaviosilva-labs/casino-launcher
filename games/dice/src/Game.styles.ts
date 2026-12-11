import styled, { css, keyframes } from "styled-components";

export type Tone = "neutral" | "win" | "lose";

const shake = keyframes`
  0% { transform: rotate(0deg) translate(0, 0); }
  25% { transform: rotate(-12deg) translate(-4px, 2px); }
  50% { transform: rotate(10deg) translate(4px, -2px); }
  75% { transform: rotate(-6deg) translate(-2px, 1px); }
  100% { transform: rotate(0deg) translate(0, 0); }
`;

export const Root = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  padding: 1.75rem;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: radial-gradient(circle at top, ${({ theme }) => theme.colors.feltTop}, ${({ theme }) => theme.colors.feltBottom});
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

export const Stage = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2rem;
  flex-wrap: wrap;
  min-height: 140px;
`;

export const History = styled.div`
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
  max-width: 220px;
`;

export const DieFace = styled.div<{ $size: number; $rolling: boolean }>`
  display: grid;
  grid-template: repeat(3, 1fr) / repeat(3, 1fr);
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  padding: ${({ $size }) => Math.round($size * 0.14)}px;
  gap: ${({ $size }) => Math.max(1, Math.round($size * 0.04))}px;
  border-radius: ${({ $size }) => Math.round($size * 0.18)}px;
  background: ${({ theme }) => theme.colors.dieFace};
  box-shadow: ${({ theme }) => theme.shadows.die};
  ${({ $rolling }) =>
    $rolling &&
    css`
      animation: ${shake} 0.25s linear infinite;
    `}
`;

export const Pip = styled.span<{ $visible: boolean }>`
  align-self: center;
  justify-self: center;
  width: 80%;
  height: 80%;
  border-radius: 50%;
  background: ${({ $visible, theme }) => ($visible ? theme.colors.pip : "transparent")};
`;

export const Message = styled.p<{ $tone: Tone }>`
  margin: 0;
  min-height: 1.5em;
  font-size: 1.05rem;
  font-weight: ${({ $tone }) => ($tone === "neutral" ? 400 : 700)};
  color: ${({ $tone, theme }) =>
    $tone === "win" ? theme.colors.win : $tone === "lose" ? theme.colors.lose : theme.colors.ink};
`;

export const SectionLabel = styled.span`
  font-size: 0.9rem;
  opacity: 0.85;
`;

export const Picks = styled.div`
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  justify-content: center;
`;

export const PickButton = styled.button<{ $active: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  padding: 0.6rem 0.7rem;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 2px solid ${({ $active, theme }) => ($active ? theme.colors.gold : theme.colors.line)};
  background: ${({ $active, theme }) => ($active ? theme.colors.goldSoft : theme.colors.panel)};
  color: ${({ theme }) => theme.colors.ink};
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

export const PickLabel = styled.span`
  font-size: 0.75rem;
  font-weight: 700;
`;

export const Controls = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  flex-wrap: wrap;
`;

export const BetButton = styled.button<{ $active: boolean }>`
  padding: 0.4rem 0.9rem;
  border-radius: ${({ theme }) => theme.radius.pill};
  border: 1px solid ${({ theme }) => theme.colors.gold};
  background: ${({ $active, theme }) => ($active ? theme.colors.gold : "transparent")};
  color: ${({ $active, theme }) => ($active ? theme.colors.goldInk : theme.colors.gold)};
  cursor: pointer;
`;

export const RollButton = styled.button`
  padding: 0.75rem 2.2rem;
  border-radius: ${({ theme }) => theme.radius.md};
  border: none;
  background: ${({ theme }) => theme.colors.red};
  color: white;
  font-size: 1.05rem;
  font-weight: 800;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }
`;

export const Footer = styled.div`
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
  justify-content: center;
  opacity: 0.85;
  font-size: 0.85rem;
`;