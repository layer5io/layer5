import React, { useState, useEffect, useRef } from "react";
import { Container, Row } from "../../../reusecore/Layout";
import SectionTitle from "../../../reusecore/SectionTitle";
import PartnerItemWrapper from "./partnerSection.style";
import { Link } from "gatsby";
import { partners } from "./partners-home-data";

const LazyPartnerImage = ({ partner }) => {
  const [imageSrc, setImageSrc] = useState("");

  useEffect(() => {
    partner.imageLink().then((module) => {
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
  const [isPaused, setIsPaused] = useState(false);
  const [repeatCount, setRepeatCount] = useState(2);
  const sliderRef = useRef(null);
  const trackRef = useRef(null);
  const repeatCountRef = useRef(repeatCount);
  repeatCountRef.current = repeatCount;

  useEffect(() => {
    const motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    const updateRepeatCount = () => {
      const slider = sliderRef.current;
      const track = trackRef.current;
      if (
        !slider ||
        !track ||
        slider.matches(":focus-within") ||
        motionQuery?.matches
      ) {
        return;
      }

      const sliderWidth = slider.clientWidth;
      const setWidth = track.scrollWidth / repeatCountRef.current;
      if (sliderWidth > 0 && setWidth > 0) {
        const needed = Math.max(2, Math.ceil(sliderWidth / setWidth) + 1);
        if (needed !== repeatCountRef.current) {
          setRepeatCount(needed);
        }
      }
    };

    updateRepeatCount();

    const slider = sliderRef.current;
    let focusOutTimer = null;
    const handleFocusOut = () => {
      if (focusOutTimer !== null) {
        clearTimeout(focusOutTimer);
      }
      focusOutTimer = setTimeout(() => {
        focusOutTimer = null;
        updateRepeatCount();
      }, 0);
    };

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined" && slider) {
      resizeObserver = new ResizeObserver(updateRepeatCount);
      resizeObserver.observe(slider);
    }
    if (slider) {
      slider.addEventListener("focusout", handleFocusOut);
    }
    if (motionQuery) {
      motionQuery.addEventListener("change", updateRepeatCount);
    }
    window.addEventListener("resize", updateRepeatCount);

    return () => {
      if (focusOutTimer !== null) {
        clearTimeout(focusOutTimer);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (slider) {
        slider.removeEventListener("focusout", handleFocusOut);
      }
      if (motionQuery) {
        motionQuery.removeEventListener("change", updateRepeatCount);
      }
      window.removeEventListener("resize", updateRepeatCount);
    };
  }, []);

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
        <div className="partner-controls">
          <button
            type="button"
            className="partner-toggle-btn"
            aria-label={
              isPaused
                ? "Resume partner logo carousel"
                : "Pause partner logo carousel"
            }
            onClick={() => setIsPaused((prev) => !prev)}
          >
            {isPaused ? "Resume" : "Pause"}
          </button>
        </div>
      </Container>
      <div
        ref={sliderRef}
        className={`partner-slider${isPaused ? " is-paused" : ""}`}
      >
        <div
          ref={trackRef}
          className="partner-track"
          style={{ "--partner-copies": repeatCount }}
        >
          {Array.from({ length: repeatCount }).map((_, copyIndex) => {
            const isDuplicate = copyIndex > 0;
            return partners.map((partner, index) => (
              <Link
                className="partner-card"
                to={partner.imageRoute}
                key={`${partner.name}-${copyIndex}-${index}`}
                aria-hidden={isDuplicate ? true : undefined}
                tabIndex={isDuplicate ? -1 : undefined}
              >
                <div className={partner.innerDivStyle}>
                  <LazyPartnerImage partner={partner} />
                </div>
              </Link>
            ));
          })}
        </div>
      </div>
    </PartnerItemWrapper>
  );
};

export default Projects;
