import styled from "styled-components";

export const Field = styled.label`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: 120px;
  min-width: 0;

  select {
    appearance: none;
    -webkit-appearance: none;
    -moz-appearance: none;
    width: 100%;
    color: ${(props) => props.theme.text};
    background-color: ${(props) => props.theme.grey212121ToWhite};
    border: 1px solid ${(props) => props.theme.grey8C8C8CToGreyA0A0A0};
    border-radius: 5px;
    padding: 15px 2.25rem 15px 15px;
    font-size: inherit;
    text-align: left;
    cursor: pointer;
    color-scheme: ${(props) => (props.$isDark ? "dark" : "light")};
    transition:
      color 0.8s cubic-bezier(0.2, 0.8, 0.2, 1),
      background-color 0.8s cubic-bezier(0.2, 0.8, 0.2, 1),
      border-color 0.2s ease;

    option {
      color: ${(props) => props.theme.text};
      background-color: ${(props) => props.theme.grey212121ToWhite};
    }

    &:focus-visible {
      outline: 2px solid ${(props) => props.theme.secondaryColor};
      outline-offset: 2px;
    }

    &:hover {
      border-color: ${(props) => props.theme.secondaryColor};
    }
  }

  .sort-chevron {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    width: 1rem;
    height: 1rem;
    color: ${(props) => props.theme.text};
    pointer-events: none;
    transition: color 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  
  @media only screen and (max-width:991px){
    width: 100px;
    select{
     padding: 10px 2rem 10px 10px;
    }
    .sort-chevron {
     right: 8px;
     width: 0.9rem;
     height: 0.9rem;
  }
  }
`;
