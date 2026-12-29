import styled from "styled-components";

const KanvasCardWrapper = styled.div`

&.transition-container {
    margin: 0%;
    max-width: 68%;
    position: relative;
    z-index: -1;
    svg {
      .prometheus-partial-colorMode_svg__colorMode1,
      .pod-partial-colorMode_svg__colorMode1,
      .ingress-gateway-partial-colorMode_svg__colorMode1 {
        fill: ${(props) => props.theme.whiteToBlack};
        transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .empty-colorMode_svg__colorMode1 {
        fill: ${(props) => props.theme.whiteToGrey121212};
        transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
      }

      .service-interface-partial-colorMode_svg__colorMode1 {
        fill: ${(props) => props.theme.whiteToBlack};
        transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
      }

      .kubernetes-partial-colorMode_svg__colorMode1 {
        fill: ${(props) => props.theme.blackToWhite};
        transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
      }

      .kubernetes-partial-colorMode_svg__colorMode2 {
        fill: ${(props) => props.theme.whiteToBlack};
        transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
    }
  }

  .ingress-gateway,
  .kubernetes,
  .pod,
  .prometheus,
  .supporting-arrows,
  .service-interface {
    position: absolute;
    top: 0%;
    left: 0%;
    scale: 0.7;
    opacity: 0;
    transition: 1s;
  }

  .supporting-arrows {
    opacity: 0;
    scale: 1;
  }

  .supporting-arrows-transition {
    opacity: 1;
    transition: 0.5s ease-out 0.75s;
  }

  .ingress-gateway {
    translate: -40% 0;
  }

  .ingress-gateway-transition {
    transform: translateX(40%);
    scale: 1;
    opacity: 1;
    transition: 0.7s;
  }

  .kubernetes {
    translate: 50% -30%;
  }

  .kubernetes-transition {
    transform: translateX(-50%) translateY(30%);
    scale: 1;
    opacity: 1;
    transition: 0.5s;
  }

  .pod {
    translate: 40% 30%;
  }

  .pod-transition {
    transform: translateX(-40%) translateY(-30%);
    scale: 1;
    opacity: 1;
    transition: 0.7s;
  }

  .prometheus {
    translate: -50% 30%;
  }

  .prometheus-transition {
    transform: translateX(50%) translateY(-30%);
    scale: 1;
    opacity: 1;
    transition: 1s;
  }

  .service-interface {
    scale: 1;
    opacity: 1;
  }

`;
export default KanvasCardWrapper;