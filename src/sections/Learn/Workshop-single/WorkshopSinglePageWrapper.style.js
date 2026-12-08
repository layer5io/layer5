import styled from "styled-components";

const WorkshopSinglePageWrapper = styled.div`
  margin-bottom: 4rem;
  display: block;

  .backBtn {
    position: relative;
    left: 0px;
    margin-top: 3rem;
    margin-left: 3rem;
    font-weight: 600;
    a {
      display: flex;
      color: ${(props) => props.theme.primaryColor};
      transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
      &:hover {
        color: ${(props) => props.theme.linkColor};
      }

      h4 {
        line-height: 1.75rem;
      }
      svg {
        font-size: 1.75rem;
      }
    }
  }

  @media screen and (max-width: 992px) {
    .backBtn {
      margin-top: 2rem;
      margin-left: 2rem;
    }
  }

  .bottomBtn {
    padding: 4rem;
    padding-top: 5rem;
    background-color: ${(props) => props.theme.grey141414ToGreyFAFAFA};
    display: flex;
    justify-content: space-evenly;
    align-items: center;
    flex-wrap: wrap;
    transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);

    button {
      margin-bottom: 1rem;
    }
  }

  @media only screen and (max-width: 25rem) {
    .backBtn {
      margin-top: 1rem;
      margin-left: 1rem;
    }
  }

  .links {
    display: flex;
    color: ${(props) => props.theme.primaryColor};
    border: 1px solid transparent;
    align-items: center;
    padding: 0.3125rem 0.9375rem;
    background-color: ${(props) => props.theme.grey3C3C3CToGreyF1F1F1};
    margin-right: 0.625rem;
    border-radius: 0.3125rem;
    font-size: 1.125rem;
    font-weight: 400;
    box-shadow: 0rem 0.0625rem 0.1875rem
      ${(props) => props.theme.whiteOneFiveToBlackOneFive};
    transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);

    &:hover,
    &:focus-visible {
      color: ${(props) => props.theme.green00D3A9ToGreen3C494F};
      background-color: ${(props) => props.theme.grey313131ToGreenC9FCF6};
      border-color: ${(props) => props.theme.secondaryColor};
      box-shadow: 0 0.3125rem 0.9375rem
        ${(props) => props.theme.whiteOneFiveToBlackOneFive};

      img {
        filter: none;
      }
    }

    img {
      height: 1.25rem;
      width: auto;
      display: block;
      padding-right: 0.625rem;
      filter: grayscale(1);
    }
  }

  .social-icons {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
  }

  .btn-and-status {
    display: block;
    margin-bottom: 1.25rem;
  }
`;

export default WorkshopSinglePageWrapper;
