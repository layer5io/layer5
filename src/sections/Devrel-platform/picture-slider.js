import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "../../assets/css/slick-theme-lite.css";
import styled from "styled-components";

import ChallangePNG from "./images/challange_mac.webp";
import DesignPNG from "./images/design_mac.webp";
import TutorialPNG from "./images/tutorial_mac.webp";

import Academy1PNG from "./images/academy-1.webp";
import Academy2PNG from "./images/academy-2.webp";
import Academy3PNG from "./images/academy-3.webp";
import Academy4PNG from "./images/academy-4.webp";



const PictureSliderWrapper = styled.div`
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
  text-align: center;

  .slick-slider {
    margin-top: 1rem;

    .slick-list {
      width: 100%;
    }

    .slick-prev,
    .slick-next {
      z-index: 1;

      &:before {
        color: ${(props) => props.theme.tertiaryColor};
      }
    }

    /* The default slick theme places the arrows 25px outside the slider
       (left/right: -25px). Inside a full-width carousel on small viewports
       that pushes them past the screen edge, so they get clipped. Keep
       them within the carousel bounds on mobile. */
    @media (max-width: 850px) {
      .slick-prev {
        left: 8px;
      }

      .slick-next {
        right: 8px;
      }
    }
  }

  .slick-track {
    display: flex;

    .slick-slide {
      display: flex;
      align-items: center;
      justify-content: center;

      img {
        width: 100%;
        max-height: 500px;
        object-fit: contain;
      }
    }
  }
`;

const PictureSlider = ({ images }) => {
  const defaultData = [ChallangePNG, TutorialPNG, DesignPNG];
  const academyData = [Academy1PNG, Academy2PNG, Academy3PNG, Academy4PNG];
  const data = images === "academy" ? academyData : (images || defaultData);

  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 2000,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          autoplay: true,
        },
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          autoplay: true,
        },
      },
    ],
  };

  return (
    <PictureSliderWrapper>
      <Slider {...settings}>
        {data.map((image, index) => (
          <img key={index} src={image} alt={`slide-${index}`} />
        ))}
      </Slider>
    </PictureSliderWrapper>
  );
};

export default PictureSlider;
