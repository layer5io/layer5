import styled from "styled-components";

const ScrollspyWrapper = styled.ul`
  &.collapsed {
    margin: 2rem 0 2rem 0;
  }

  .nav-item {
    position: relative;
    overflow: hidden;
    &:hover {
      .menu-link {
        span {
          color: ${(props) => props.theme.menuHoverColor};
          &:before {
            opacity: 1;
            animation: flowin 0.5s ease-in;
          }
        }
      }
    }
  }

  .menu-link {
    margin: auto 1.25rem;
    padding: 0.25rem 0 0.25rem;
    &:before {
      content: none;
    }
    span {
      &:before {
        content: "";
        position: absolute;
        bottom: 0;
        width: 100%;
        height: 1px;
        opacity: 0;
        background: ${(props) => props.theme.menuHoverColor};
        transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
    }
  }

  .dropdown {
    position: absolute;
    background: ${(props) => props.theme.body};
    opacity: 0;
    border: 1px solid ${(props) => props.theme.grey141414ToGreyF5F5F5};
    border-radius: 50px;
    top: 100%;
    left: 0;
    width: 120%;
    display: block;
    box-shadow: 0px 5px 10px 1px rgba(0, 179, 159, 0.5);
    animation: bobbleout ease 0.18s forwards;
    pointer-events: none;
    transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);

    li {
      padding-top: 5px;
      a {
        display: block;
        &:hover {
          color: ${(props) => props.theme.menuHoverColor} !important;
        }
        &:before {
          content: none;
        }
      }
    }
  }

  &:hover > ul {
    animation: bobble ease 0.3s forwards;
    pointer-events: auto;
    visibility: visible;
  }

  .wrap {
    display: block;
    position: absolute;
    top: 100%;
    left: 0;
    width: 100%;
    height: 350px;
    margin-top: -2rem;
    visibility: visible;
  }

  .nav-grid {
    display: grid;
    grid-template-columns: 35% 65%;

    .hr {
      background: ${(props) => props.theme.grey141414ToGreyFAFAFA};
      display: flex;
      flex-direction: column;
      position: relative;
      padding: 3em;
      border-radius: 50px 0 0 50px;
      transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);

      .sub-item {
        padding: 0;
      }
      .section {
        color: ${(props) => props.theme.text};
        font-size: 20px;
        font-weight: 600;
        margin-left: 0px;
        padding-left: 0px;
        transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      li:nth-last-child(2) {
        margin-bottom: auto;
      }
      .action-items {
        margin-top: 10px;
        position: relative;
        .action-link {
          padding: 2px 0;
          display: block;
          .readmore-btn {
            color: ${(props) => props.theme.text};
            transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
          }
          &:before {
            content: none;
          }
          &:hover {
            .readmore-btn {
              color: ${(props) => props.theme.menuHoverColor};
              svg {
                margin-left: 3px;
                transform: scale(1.2);
              }
            }
          }
        }
      }
    }

    .nav-display {
      border-left: 2px solid ${(props) => props.theme.grey3C3C3CToGreyF1F1F1};
      padding-top: 1em;
      padding-bottom: 1em;
      border-radius: 0 50px 50px 0;
      display: grid;
      grid-template-columns: 50% 50%;
      transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
      @media screen and (max-width: 992px) and (min-width: 912px) {
        padding: 0.5em;
      }
    }

    .single-card {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .card-text {
      display: flex;
      flex-direction: column;
      padding: 5%;
      p {
        font-weight: bold;
        font-size: 1.25rem;
        text-align: center;
      }
      h6 {
        font-size: 15px;
        line-height: 1.5rem;
        text-align: center;
      }
      a {
        padding: 0%;
      }
    }
  }

  @media only screen and (max-width: 1100px) {
    &.collapsed {
      display: none;
    }
  }

  @keyframes bobble {
    0% {
      transform: translate3d(0px, -15px, 0px) scale(0.75, 0.75);
      opacity: 0;
    }
    50% {
      transform: translate3d(0px, 0px, 4px) perspective(800px);
      opacity: 70%;
    }
    100% {
      transform: translate3d(0px, 0px, 8px) scale(1, 1);
      opacity: 100%;
    }
  }

  @keyframes bobbleout {
    0% {
      transform: translate3d(0px, 0px, 8px) scale(0.9, 0.9);
      opacity: 40%;
    }
    50% {
      transform: translate3d(0px, 0px, 4px) scale(0.75, 0.75);
      opacity: 20%;
    }
    100% {
      transform: translate3d(0px, -15px, 0px) scale(0.5, 0.5);
      opacity: 0;
    }
  }

  @keyframes flowin {
    0% {
      transform: translate3d(-10px, 0px, 0px);
      opacity: 0;
    }
    50% {
      transform: translate3d(10px, 0px, 0px);
      opacity: 0.5;
    }
    100% {
      transform: translate3d(0px, 0px, 0px);
      opacity: 1;
    }
  }
`;

export default ScrollspyWrapper;