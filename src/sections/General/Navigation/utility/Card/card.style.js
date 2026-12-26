import styled from "styled-components";

const CardWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
 .anchor::before {
    content: none;
  }
 .post-block {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    min-height: 300px;
    overflow: hidden;
    margin: 0 auto;
    padding: 1rem 1rem 0rem 1rem;
    &:hover {
      box-shadow: ${(props) => props.theme.boxShadowGreyBABABAtoBlackTwoFive};
      border-radius: 1rem;
      .readmore-btn {
        color: ${(props) => props.theme.menuHoverColor};
        svg {
          margin-left: 3px;
          transform: scale(1.2);
        }
      }
      .post-title {
        color: ${(props) => props.theme.text};
        transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
    }
    a:before {
      content: none;
    }
  }

  .readmore-btn-wrapper {
    display: flex;
    justify-content: space-between;
  }

  .post-thumb-block {
    overflow: hidden;
    border-radius: 10px;
    height: 160px;
    max-width: 100%;
    margin: 0 auto;
    .gatsby-image-wrapper,
    .old-gatsby-image-wrapper {
      height: 100%;
      transition: all 0.3s ease-in;
    }
    img {
      max-width: 240px;
      max-height: 160px;
      width: auto;
      height: inherit;
      display: block;
      text-align: center;
      margin-left: auto;
    }
  }
  .post-content-block {
    display: flex;
    flex-direction: column;
    flex-grow: 1;
    justify-content: flex-start;
    border-radius: 0 0 3px 3px;
    position: relative;
    padding: 20px 0px;
  }
  .post-title {
    font-size: 16px;
    font-weight: 600;
    line-height: 28px;
    color: ${(props) => props.theme.lightTextColor};
    margin-bottom: 20px;
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    -webkit-transition: 450ms all;
    transition: 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
    &:hover {
      color: ${(props) => props.theme.highlightLightColor};
    }

    @supports (-webkit-line-clamp: 2) {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: initial;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
  }

`;

export default CardWrapper;