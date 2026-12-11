import styled from "styled-components";

export const Layout = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

export const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 2rem;
  background: ${({ theme }) => theme.colors.panel};
  border-bottom: 1px solid ${({ theme }) => theme.colors.headerLine};
`;

export const Brand = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.gold};
  font-size: 1.4rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
`;

export const Wallet = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

export const Player = styled.span`
  opacity: 0.8;
`;

export const Balance = styled.span`
  padding: 0.35rem 0.8rem;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.gold};
  color: ${({ theme }) => theme.colors.goldInk};
  font-weight: 700;
`;

export const ResetButton = styled.button`
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: transparent;
  color: inherit;
  padding: 0.3rem 0.7rem;
`;

export const Main = styled.main`
  flex: 1;
  padding: 2rem;
  max-width: 1100px;
  width: 100%;
  margin: 0 auto;
`;

export const Title = styled.h1`
  margin: 0 0 0.25rem;
`;

export const Subtitle = styled.p`
  margin: 0 0 2rem;
  opacity: 0.75;
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.5rem;
`;