import React, { useEffect, useRef, useState } from "react";
import { withPrefix } from "gatsby";
import loadable from "@loadable/component";
// import { Link } from "gatsby";

import { Container, Row, Col } from "../../../reusecore/Layout";
import SectionTitle from "../../../reusecore/SectionTitle";
import Button from "../../../reusecore/Button";
import VintageBox from "../../../reusecore/VintageBox";
import BGImg from "../../../components/BGImage";
// The YouTube player is large and is not needed until the user clicks play.
const ReactPlayer = loadable(() => import("react-player/youtube"), {
  ssr: false,
});
// import mesheryPlayground from "./meshery-playground-kanvas.png";
import videoThumbnail from "./meshery-infrastructure-as-diagram.webp";

import { FaMapMarkedAlt } from "@react-icons/all-files/fa/FaMapMarkedAlt";
import { BsArrowUpRight } from "@react-icons/all-files/bs/BsArrowUpRight";
import playIcon from "../../../assets/images/homePage-images/play-button.webp";

import Banner1SectionWrapper from "./banner4.style";

// import kanvasVideo from "../../../assets/video/meshery/kanvas/kanvas-short-consul.mp4";

const heroImageSrc = withPrefix("/images/lite/poster.webp");

// 1x1 transparent GIF. Narrow screens hide the video column, so the <picture>
// below gives them this fallback and they do not download the poster.
const emptyImage =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const Banner1 = (props) => {
  const [showPlayer, setShowPlayer] = useState(false);
  const videoWrapperRef = useRef(null);
  const posterRef = useRef(null);
  // Start the player chunk download on hover, so the click does not wait for it.
  const preloadPlayer = () => ReactPlayer.preload();

  // After the click, move focus into the player, so Tab reaches its controls.
  // The poster is now tabIndex -1 and comes after the player in the DOM.
  useEffect(() => {
    if (!showPlayer) return undefined;
    let attempts = 0;
    const timer = window.setInterval(() => {
      const active = document.activeElement;
      // Stop if the user moved focus somewhere else.
      if (active && active !== posterRef.current && active !== document.body) {
        window.clearInterval(timer);
        return;
      }
      const iframe = videoWrapperRef.current?.querySelector("iframe");
      if (iframe) {
        iframe.focus({ preventScroll: true });
        window.clearInterval(timer);
        return;
      }
      if (++attempts >= 100) window.clearInterval(timer);
    }, 100);
    return () => window.clearInterval(timer);
  }, [showPlayer]);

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
            <div className="video-wrapper video-loaded" ref={videoWrapperRef}>
              {showPlayer && (
                <ReactPlayer
                  url="https://youtu.be/034nVaQUyME?si=Yya8m6i7JUoSdZm4"
                  playing
                  controls
                  width="100%"
                  height="100%"
                  className="embedVideo"
                  config={{
                    youtube: {
                      playerVars: {
                        rel: 0,
                        modestbranding: 1,
                      }
                    }
                  }}
                />
              )}
              {/* The poster stays mounted under the player, so the box is not
                  blank while the player chunk and the video load. */}
              <button
                type="button"
                ref={posterRef}
                className={`video-poster${showPlayer ? " behind-player" : ""}`}
                aria-label="Play video: Meshery infrastructure as diagram"
                tabIndex={showPlayer ? -1 : undefined}
                onMouseEnter={preloadPlayer}
                onFocus={preloadPlayer}
                onClick={() => setShowPlayer(true)}
              >
                {/* Only wide viewports show this column, so only they fetch
                    the poster. The <source> keeps the fetch in the HTML, so
                    it still starts before hydration. */}
                <picture>
                  <source media="(min-width: 768px)" srcSet={videoThumbnail} />
                  <img
                    className="video-poster-img"
                    src={emptyImage}
                    alt="Meshery infrastructure as diagram video preview"
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                  />
                </picture>
                <img
                  src={playIcon}
                  className="playBtn"
                  alt=""
                  loading="eager"
                />
              </button>
            </div>
          </Col>
        </Row>
      </BGImg>
    </Banner1SectionWrapper>
  );
};

export default Banner1;
