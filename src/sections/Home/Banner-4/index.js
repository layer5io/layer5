import React, { useState } from "react";
import { withPrefix } from "gatsby";

import { Container, Row, Col } from "../../../reusecore/Layout";
import SectionTitle from "../../../reusecore/SectionTitle";
import Button from "../../../reusecore/Button";
import VintageBox from "../../../reusecore/VintageBox";
import BGImg from "../../../components/BGImage";

import { FaMapMarkedAlt } from "@react-icons/all-files/fa/FaMapMarkedAlt";
import { BsArrowUpRight } from "@react-icons/all-files/bs/BsArrowUpRight";
import playIcon from "../../../assets/images/homePage-images/play-button.webp";

import Banner1SectionWrapper from "./banner4.style";

const heroImageSrc = withPrefix("/images/lite/poster.webp");
const videoTitle = "Meshery infrastructure as a diagram";

const focusVideo = (iframe) => {
  iframe?.focus({ preventScroll: true });
};

const Banner1 = (props) => {
  const [showVideo, setShowVideo] = useState(false);

  return (
    <Banner1SectionWrapper {...props}>
      <BGImg title="heroImage" src={heroImageSrc}>
        <Row style={{ marginRight: 0 }}>
          <Col $sm={4} $lg={6} className="section-title-wrapper text-col">
            <Container $fullWidthSM>
              <SectionTitle
                className="section-title"
                $leftAlign={true}
                $UniWidth="100%"
              >
                <h1>Kubernetes is better with friends</h1>
                <h2>
                  Collaborate to innovate
                </h2>
              </SectionTitle>
              <span className="vintage-box-container">
                <VintageBox $right={true} $vintageOne={true}>
                  <Button $primary className="banner-btn one" title="Learn about Kanvas" $url="/cloud-native-management/kanvas">
                    <FaMapMarkedAlt size={21} className="icon-left" />
                  </Button>
                  <Button $secondary className="banner-btn two" title="Open in Playground" $url="https://kanvas.new/" $external={true}>
                    <BsArrowUpRight size={21} className="icon-left" />
                  </Button>
                </VintageBox>
              </span>
            </Container>
          </Col>
          <Col $sm={4} $lg={6} className="section-title-wrapper video-col">
            <div className="video-wrapper">
              {showVideo ? (
                <iframe
                  ref={focusVideo}
                  src="https://www.youtube.com/embed/034nVaQUyME?autoplay=1&rel=0"
                  title={videoTitle}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  className="video-poster"
                  aria-label={`Play video: ${videoTitle}`}
                  onClick={() => setShowVideo(true)}
                >
                  <img src={playIcon} className="playBtn" loading="lazy" alt="" />
                </button>
              )}
            </div>
          </Col>
        </Row>
      </BGImg>
    </Banner1SectionWrapper>
  );
};

export default Banner1;
