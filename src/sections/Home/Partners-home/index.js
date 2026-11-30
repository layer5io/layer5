import React, { useState, useEffect } from "react";
import { Container, Row } from "../../../reusecore/Layout";
import SectionTitle from "../../../reusecore/SectionTitle";
import PartnerItemWrapper from "./partnerSection.style";
import { Link } from "gatsby";
import { partners } from "./partners-home-data";

const partnerSlides = [...partners, ...partners];

const LazyPartnerImage = ({ partner }) => {
  const [imageSrc, setImageSrc] = useState("");

  useEffect(() => {
    partner.imageLink().then(module => {
      setImageSrc(module.default);
    });
  }, [partner.imageLink]);

  return (
    <img
      className="partner-image"
      id={partner.name}
      loading="lazy"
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
      <div className="partner-slider">
        <div className="partner-track">
          {partnerSlides.map((partner, index) => {
            const isDuplicate = index >= partners.length;
            return (
              <Link
                className="partner-card"
                to={partner.imageRoute}
                key={`${partner.name}-${index}`}
                aria-hidden={isDuplicate ? true : undefined}
                tabIndex={isDuplicate ? -1 : undefined}
              >
                <div className={partner.innerDivStyle}>
                  <LazyPartnerImage partner={partner} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </PartnerItemWrapper>
  );
};

export default Projects;
