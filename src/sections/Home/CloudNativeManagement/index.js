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
import PlayerErrorBoundary from "../../../components/PlayerErrorBoundary";

// Defer loading react-player until the user hovers, touches, focuses, or clicks play.
const ReactPlayer = loadable(() => import("react-player/youtube"), {
  ssr: false,
});

const BannerDefault = () => {
  const [showPlayer, setShowPlayer] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [playerAttempt, setPlayerAttempt] = useState(0);
  const videoWrapperRef = useRef(null);
  const posterRef = useRef(null);

  // Preload the player chunk on hover, touch, or focus so clicks start quickly.
  const preloadPlayer = () => {
    Promise.resolve(ReactPlayer.preload()).catch(() => {});
  };

  const failPlayer = () => {
    setShowPlayer(false);
    setPlayerReady(false);
  };

  const startPlayer = () => {
    setPlayerReady(false);
    setPlayerAttempt((attempt) => attempt + 1);
    setShowPlayer(true);
  };

  // Start the load timeout as soon as playback is requested, so a player that
  // never becomes ready cannot stay in the loading state forever.
  useEffect(() => {
    if (!showPlayer || playerReady) return undefined;
    const wrapper = videoWrapperRef.current;
    if (!wrapper) return undefined;

    const timeoutId = window.setTimeout(() => {
      if (!wrapper.querySelector("iframe")) {
        failPlayer();
      }
    }, 15000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [showPlayer, playerAttempt, playerReady]);

  // Move focus into the player iframe once it is ready for keyboard input.
  // Until then the poster stays on top and in the Tab order.
  useEffect(() => {
    if (!playerReady) return undefined;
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
        failPlayer();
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
  }, [playerReady]);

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
                          A cloud native manager that enables the design and
                          management of all Kubernetes-based infrastructure and
                          applications (multi-cloud).
                        </p>
                        <p>
                          Among other features, As an extensible platform,
                          Meshery offers visual and collaborative GitOps,
                          freeing you from the chains of YAML while managing
                          Kubernetes multi-cluster deployments.
                        </p>
                      </div>
                    </div>
                  </h3>
                  <div className="join-community">
                    <Button
                      $primary
                      className="join-community-button"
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
                <PlayerErrorBoundary key={playerAttempt} onError={failPlayer}>
                  <ReactPlayer
                    url="https://youtu.be/qaoYRP3oLok"
                    playing
                    controls
                    width="100%"
                    height="100%"
                    className="embedVideo"
                    onReady={() => setPlayerReady(true)}
                    onError={failPlayer}
                  />
                </PlayerErrorBoundary>
              )}
              {/* Keep the poster mounted behind the player so the box stays filled
                  while the player chunk and YouTube iframe load. */}
              <button
                type="button"
                ref={posterRef}
                className={`video-poster${playerReady ? " behind-player" : ""}`}
                aria-label={
                  showPlayer
                    ? "Loading video. Click again to retry."
                    : "Play video: Kanvas designer"
                }
                tabIndex={playerReady ? -1 : undefined}
                aria-hidden={playerReady || undefined}
                onMouseEnter={preloadPlayer}
                onTouchStart={preloadPlayer}
                onFocus={preloadPlayer}
                onClick={startPlayer}
              >
                <img
                  className="imgHero"
                  src={imgHero}
                  srcSet={`${imgHero750} 750w, ${imgHero1080} 1080w, ${imgHero} 1690w`}
                  sizes="(max-width: 767px) 100vw, (max-width: 1200px) 60vw, (max-width: 1600px) 55vw, 49vw"
                  loading="lazy"
                  alt="kanvas designer"
                  width="1690"
                  height="994"
                />
                <img src={playIcon} className="playBtn" loading="lazy" alt="" />
              </button>
            </div>
          </Col>
        </Row>
      </div>
    </BannerSectionWrapper>
  );
};

export default BannerDefault;
