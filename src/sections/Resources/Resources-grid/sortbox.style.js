import styled from "styled-components";

export const Field = styled.label`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: 100px;
  min-width: 0;

  &:focus-within {
    z-index: 10;
  }

  span {
    color: ${(props) => props.$text};
    font-size: 0.875rem;
  }

  .sort-button,
  .sort-option {
    color: ${(props) => props.$text};
    background-color: ${(props) => props.$fill};
    border: 1px solid ${(props) => props.$border};
    border-radius: 5px;
    padding: 15px;
    font-size: inherit;
    text-align: left;
    cursor: pointer;
  }

  .sort-menu {
    position: absolute;
    top: calc(100% + 0.25rem);
    left: 0;
    right: 0;
    z-index: 2;
    margin: 0;
    padding: 0.25rem;
    list-style: none;
    background-color: ${(props) => props.$fill};
    border: 1px solid ${(props) => props.$border};
    border-radius: 5px;
  }

  .sort-option {
    width: 100%;
    border: none;
    box-shadow: none;
  }
`;
