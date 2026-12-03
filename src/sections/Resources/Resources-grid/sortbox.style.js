import styled from "styled-components";

export const Field = styled.label`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: 120px;
  min-width: 0;

  select {
    color: ${(props) => props.$text};
    background-color: ${(props) => props.$fill};
    border: 1px solid ${(props) => props.$border};
    border-radius: 5px;
    padding: 15px;
    font-size: inherit;
    text-align: left;
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid ${(props) => props.$focus};
      outline-offset: 2px;
    }

    &:hover {
      background-color: ${(props) => props.$hover};
    }
  }
`;
