import React, { useState, useEffect } from "react";
import { Container, Row } from "../../../reusecore/Layout";
import SectionTitle from "../../../reusecore/SectionTitle";
import PartnerItemWrapper from "./partnerSection.style";
import { Link } from "gatsby";
import { partners } from "./partners-home-data";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";

const settings = {
  initialSlide: 1,
  lazyLoad: false,
  arrows: false,
  dots: false,
  infinite: true,
  speed: 500,
  centerMode: true,
  variableWidth: true,
  autoplay: true,
  autoplaySpeed: 1500,
  className: "partner-slider",
  responsive: [
    {
      breakpoint: 1400,
      settings: "unslick"
    }
  ]
};

const LazyPartnerImage = ({ partner }) => {
  const [imageSrc, setImageSrc] = useState(partner.imageSrc || "");

  useEffect(() => {
    if (partner.imageSrc || !partner.imageLink) {
      return;
    }
    let isMounted = true;
    partner.imageLink().then((module) => {
      if (isMounted) {
        setImageSrc(module.default);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [partner.imageSrc, partner.imageLink]);

  return (
    <img
      className="partner-image"
      id={partner.name}
      loading={partner.imageSrc ? "eager" : "lazy"}
      fetchPriority={partner.imageSrc ? "low" : undefined}
      decoding="async"
      src={
        imageSrc ||
        `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${partner.imageWidth}' height='${partner.imageHeight}'/%3E`
      }
      alt={partner.name}
      width={partner.imageWidth}
      height={partner.imageHeight}
    />
  );
};

const Projects = () => {
  return (
    <PartnerItemWrapper>
      <Container>
        <Row>
          <SectionTitle
            className="section-title"
            $leftAlign={true}
            $UniWidth="75%"
          >
            <h4>ENGAGING AND COLLABORATING WITH</h4>
          </SectionTitle>
        </Row>
      </Container>
      <Slider {...settings}>
        {partners.map((partner) => {
          const logo = (
            <div className={partner.innerDivStyle}>
              <LazyPartnerImage partner={partner} />
            </div>
          );

          return partner.imageRoute ? (
            <Link className="partner-card" to={partner.imageRoute} key={partner.name}>
              {logo}
            </Link>
          ) : (
            <div className="partner-card" key={partner.name}>
              {logo}
            </div>
          );
        })}
      </Slider>
    </PartnerItemWrapper>
  );
};

export default Projects;
