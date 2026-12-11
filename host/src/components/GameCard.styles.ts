import styled from "styled-components";

interface AccentProps {
  $accent: string;
}

export const Card = styled.article<AccentProps>`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.25rem;
  border-radius: ${({ theme }) => theme.radius.xl};
  background: ${({ theme }) => theme.colors.panel};
  border: 1px solid color-mix(in srgb, ${({ $accent }) => $accent} 60%, transparent);
`;

export const Art = styled.div<AccentProps>`
  display: grid;
  place-items: center;
  height: 120px;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: linear-gradient(135deg, ${({ $accent }) => $accent}, #00000088);
  font-size: 3rem;
  font-weight: 900;
`;

export const Name = styled.h2`
  margin: 0.5rem 0 0;
  font-size: 1.2rem;
`;

export const Description = styled.p`
  margin: 0;
  flex: 1;
  opacity: 0.75;
`;

export const PlayButton = styled.button<AccentProps>`
  border: none;
  border-radius: ${({ theme }) => theme.radius.md};
  padding: 0.6rem;
  background: ${({ $accent }) => $accent};
  color: ${({ theme }) => theme.colors.cardInk};
  font-weight: 700;
`;

export const Soon = styled.span`
  text-align: center;
  padding: 0.6rem;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 1px dashed ${({ theme }) => theme.colors.dashed};
  opacity: 0.6;
`;