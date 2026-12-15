import React, { useEffect, useRef, useState } from "react";
import loadable from "@loadable/component";
import { Row, Col } from "../../../reusecore/Layout";
import SectionTitle from "../../../reusecore/SectionTitle";
import Button from "../../../reusecore/Button";
import svgBackground from "../../../assets/images/homePage-images/background.svg";
import playIcon from "../../../assets/images/homePage-images/play-button.webp";

// Defer loading react-player until the user hovers or clicks play.
const ReactPlayer = loadable(() => import("react-player/youtube"), {
  ssr: false,
});

import BannerSectionWrapper from "./statement.style";

import imgHero from "../../../assets/images/meshery-dashboard-hero-image.webp";

const BannerDefault = () => {
  const [showPlayer, setShowPlayer] = useState(false);
  const videoWrapperRef = useRef(null);
  const posterRef = useRef(null);

  // Preload the player chunk on hover or focus so clicks start immediately.
  const preloadPlayer = () => ReactPlayer.preload();

  // Move focus into the player iframe once mounted so keyboard Tab reaches controls.
  useEffect(() => {
    if (!showPlayer) return undefined;
    let attempts = 0;
    const timer = window.setInterval(() => {
      const active = document.activeElement;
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
    <BannerSectionWrapper>
      <div className="section">
        <Row className="row">
          <Col $sm={12} $md={6} $lg={6} className="left-col">
            <div className="left">
              <div className="left-child">
                <div className="svg-background">
                  <img src={svgBackground} alt="background" loading="lazy" />
                </div>
                <SectionTitle
                  className="section-title"
                  $leftAlign={true}
                  $UniWidth="100%"
                >
                  <h4 className="statement">Meshery is</h4>
                  <div className="demo">
                    <span>a self-service engineering platform</span>
                  </div>
                  <h3 className="statement">
                    <div className="side">
                      {/* <div className="side-text">
                        The <span>extensible</span> cloud native manager.
                      </div> */}
                      <div className="description">
                        <p>
                          A cloud native manager that enables the design and management of all Kubernetes-based infrastructure and applications (multi-cloud).
                        </p>
                        <p>
                          Among other features, As an extensible platform, Meshery offers visual and collaborative GitOps, freeing you from the chains of YAML while managing Kubernetes multi-cluster deployments.
                        </p>
                      </div>
                    </div>
                  </h3>
                  <div className="join-community">
                    <Button
                      $primary                      className="join-community-button"
                      title="Extend your control"
                      $url="/cloud-native-management/meshery"
                    />
                  </div>
                </SectionTitle>
              </div>
            </div>
          </Col>
          <Col $sm={12} $md={6} $lg={6} className="right-col">
            <div className="vidHero" ref={videoWrapperRef}>
              {showPlayer && (
                <ReactPlayer
                  url="https://youtu.be/qaoYRP3oLok"
                  playing
                  controls
                  width="100%"
                  height="100%"
                  className="embedVideo"
                />
              )}
              {/* Keep the poster mounted behind the player so the box stays filled
                  while the player chunk and YouTube iframe load. */}
              <button
                type="button"
                ref={posterRef}
                className={`video-poster${showPlayer ? " behind-player" : ""}`}
                aria-label="Play video: Kanvas designer"
                tabIndex={showPlayer ? -1 : undefined}
                onMouseEnter={preloadPlayer}
                onFocus={preloadPlayer}
                onClick={() => setShowPlayer(true)}
              >
                <img
                  className="imgHero"
                  src={imgHero}
                  loading="lazy"
                  alt="kanvas designer"
                  width="100%"
                  height="100%"
                />
                <img
                  src={playIcon}
                  className="playBtn"
                  loading="lazy"
                  alt=""
                />
              </button>
            </div>
          </Col>
        </Row>
      </div>
    </BannerSectionWrapper>
  );
};

export default BannerDefault;
