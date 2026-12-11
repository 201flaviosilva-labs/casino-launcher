import styled from "styled-components";

export const Root = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  padding: 2rem;
  border-radius: ${({ theme }) => theme.radius.xl};
  background: linear-gradient(
    180deg,
    ${({ theme }) => theme.colors.cabinetTop},
    ${({ theme }) => theme.colors.cabinetBottom}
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

export const Reels = styled.div`
  display: flex;
  gap: 0.75rem;
`;

export const Reel = styled.div<{ $spinning: boolean }>`
  display: grid;
  place-items: center;
  width: 110px;
  height: 130px;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.reelFace};
  color: ${({ theme }) => theme.colors.darkInk};
  font-size: 2.4rem;
  font-weight: 900;
  box-shadow: ${({ theme }) => theme.shadows.reel};
  opacity: ${({ $spinning }) => ($spinning ? 0.4 : 1)};
`;

export const Bets = styled.div`
  display: flex;
  gap: 0.5rem;
`;

export const BetButton = styled.button<{ $active: boolean }>`
  padding: 0.4rem 0.9rem;
  border-radius: ${({ theme }) => theme.radius.pill};
  border: 1px solid ${({ theme }) => theme.colors.gold};
  background: ${({ $active, theme }) => ($active ? theme.colors.gold : "transparent")};
  color: ${({ $active, theme }) => ($active ? theme.colors.darkInk : theme.colors.gold)};
  cursor: pointer;
`;

export const SpinButton = styled.button`
  padding: 0.8rem 2.5rem;
  border-radius: ${({ theme }) => theme.radius.md};
  border: none;
  background: ${({ theme }) => theme.colors.spin};
  color: ${({ theme }) => theme.colors.spinInk};
  font-size: 1.1rem;
  font-weight: 800;
  cursor: pointer;
`;

export const Message = styled.p`
  min-height: 1.5em;
  margin: 0;
`;

export const Footer = styled.div`
  display: flex;
  gap: 1.5rem;
  opacity: 0.8;
  font-size: 0.9rem;
`;