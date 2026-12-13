import React, { useEffect, useRef, useState } from "react";
import loadable from "@loadable/component";
import { Row, Col } from "../../../reusecore/Layout";
import SectionTitle from "../../../reusecore/SectionTitle";
import Button from "../../../reusecore/Button";
import svgBackground from "../../../assets/images/homePage-images/background.svg";
import playIcon from "../../../assets/images/homePage-images/play-button.webp";

import BannerSectionWrapper from "./statement.style";
import imgHero from "../../../assets/images/meshery-dashboard-hero-image.webp";
import imgHero750 from "../../../assets/images/meshery-dashboard-hero-image-750w.webp";
import imgHero1080 from "../../../assets/images/meshery-dashboard-hero-image-1080w.webp";

// Defer loading react-player until the user hovers, touches, focuses, or clicks play.
const ReactPlayer = loadable(() => import("react-player/youtube"), {
  ssr: false,
});

class PlayerErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    if (this.props.onError) {
      this.props.onError();
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

const BannerDefault = () => {
  const [showPlayer, setShowPlayer] = useState(false);
  const videoWrapperRef = useRef(null);
  const posterRef = useRef(null);

  // Preload the player chunk on hover, touch, or focus so clicks start quickly.
  const preloadPlayer = () => {
    Promise.resolve(ReactPlayer.preload()).catch(() => {});
  };

  const handlePlayerFailure = () => setShowPlayer(false);

  // Move focus into the player iframe once mounted so keyboard Tab reaches controls,
  // and restore the poster if the player fails to appear.
  useEffect(() => {
    if (!showPlayer) return undefined;
    const wrapper = videoWrapperRef.current;
    if (!wrapper) return undefined;

    const focusIframe = () => {
      const iframe = wrapper.querySelector("iframe");
      if (!iframe) return false;
      const active = document.activeElement;
      if (!active || active === posterRef.current || active === document.body) {
        iframe.focus({ preventScroll: true });
      }
      return true;
    };

    if (focusIframe()) return undefined;

    let observer;
    const timeoutId = window.setTimeout(() => {
      if (observer) observer.disconnect();
      if (!wrapper.querySelector("iframe")) {
        setShowPlayer(false);
      }
    }, 15000);

    if (typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(() => {
        if (focusIframe()) {
          window.clearTimeout(timeoutId);
          observer.disconnect();
        }
      });
      observer.observe(wrapper, { childList: true, subtree: true });
    }

    return () => {
      window.clearTimeout(timeoutId);
      if (observer) observer.disconnect();
    };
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
                <PlayerErrorBoundary onError={handlePlayerFailure}>
                  <ReactPlayer
                    url="https://youtu.be/qaoYRP3oLok"
                    playing
                    controls
                    width="100%"
                    height="100%"
                    className="embedVideo"
                    onError={handlePlayerFailure}
                  />
                </PlayerErrorBoundary>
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
                onTouchStart={preloadPlayer}
                onFocus={preloadPlayer}
                onClick={() => setShowPlayer(true)}
              >
                <img
                  className="imgHero"
                  src={imgHero}
                  srcSet={`${imgHero750} 750w, ${imgHero1080} 1080w, ${imgHero} 1690w`}
                  sizes="(max-width: 767px) 100vw, (max-width: 1200px) 60vw, (max-width: 1600px) 55vw, 49vw"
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
