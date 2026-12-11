import styled from "styled-components";

export const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

export const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

export const OutlineButton = styled.button`
  border: 1px solid ${({ theme }) => theme.colors.gold};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: transparent;
  color: ${({ theme }) => theme.colors.gold};
  padding: 0.4rem 0.8rem;
`;

export const Name = styled.span`
  font-weight: 700;
  font-size: 1.2rem;
`;

export const Entry = styled.code`
  margin-left: auto;
  opacity: 0.5;
  font-size: 0.8rem;
`;

export const Panel = styled.div`
  padding: 2rem;
  border-radius: ${({ theme }) => theme.radius.xl};
  background: ${({ theme }) => theme.colors.panel};
`;

export const ErrorDetails = styled.pre`
  white-space: pre-wrap;
  opacity: 0.7;
`;