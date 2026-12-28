import React, { useState, useEffect, useRef } from "react";
import Button from "../../../reusecore/Button";
import { Container, Row } from "../../../reusecore/Layout";
import SectionTitle from "../../../reusecore/SectionTitle";
import PartnerItemWrapper from "./partnerSection.style";
import { Link } from "gatsby";
import { partners } from "./partners-home-data";
import { useInView } from "react-intersection-observer";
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
  pauseOnHover: false,
  className: "partner-slider",
};

const LazyPartnerImage = ({ partner, shouldLoad }) => {
  const [imageSrc, setImageSrc] = useState(partner.imageSrc || "");

  useEffect(() => {
    if (!shouldLoad || partner.imageSrc || !partner.imageLink) {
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
  }, [partner.imageSrc, partner.imageLink, shouldLoad]);

  return (
    <img
      className="partner-image"
      loading="lazy"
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
  // Keep the links in the initial HTML and delay carousel layout until needed.
  const { ref, inView } = useInView({
    rootMargin: "300px 0px",
    triggerOnce: true,
    fallbackInView: true,
  });
  const [isWide, setIsWide] = useState(false);
  const [Slider, setSlider] = useState(null);
  const [carouselFailed, setCarouselFailed] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [retryFocused, setRetryFocused] = useState(false);
  const [renderCarousel, setRenderCarousel] = useState(false);
  const sliderRef = useRef(null);
  const showCarousel = isWide && inView;
  const autoplay = showCarousel && !focusWithin && !hovered;

  // Replacing the cards would discard the focused link. Defer the switch
  // until focus has left the section, including during viewport changes.
  useEffect(() => {
    if (!focusWithin) setRenderCarousel(Boolean(showCarousel && Slider));
  }, [focusWithin, showCarousel, Slider]);

  // Manage hover and focus together so neither can restart the other's pause.
  useEffect(() => {
    if (!renderCarousel || !sliderRef.current) return;
    if (autoplay) sliderRef.current.slickPlay();
    else sliderRef.current.slickPause();
  }, [renderCarousel, autoplay]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1401px)");
    const update = () => setIsWide(media.matches);
    update();
    if (media.addEventListener) {
      media.addEventListener("change", update);
      return () => media.removeEventListener("change", update);
    }
    media.addListener(update);
    return () => media.removeListener(update);
  }, []);

  useEffect(() => {
    if (!showCarousel || Slider) return;

    if (carouselFailed) {
      const retry = () => setCarouselFailed(false);
      window.addEventListener("online", retry);
      return () => window.removeEventListener("online", retry);
    }

    let active = true;
    import("react-slick").then(
      ({ default: LoadedSlider }) => {
        if (active) setSlider(() => LoadedSlider);
      },
      () => {
        if (active) setCarouselFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [showCarousel, Slider, carouselFailed]);

  const cards = partners.map((partner) => {
    const logo = (
      <div className={partner.innerDivStyle}>
        <LazyPartnerImage partner={partner} shouldLoad={inView} />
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
  });
  return (
    <PartnerItemWrapper
      ref={ref}
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
      }}
    >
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
      {/* Slick removes its links from the tab order. Keep one keyboard-accessible
          list and reveal it in place of the carousel as soon as it gets focus. */}
      <div
        className={renderCarousel ? "partner-layout partner-layout--carousel" : "partner-layout"}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="partner-slider partner-slider--static">{cards}</div>
        {renderCarousel && Slider && (
          <div className="partner-carousel" aria-hidden="true">
            <Slider {...settings} ref={sliderRef}>{cards}</Slider>
          </div>
        )}
      </div>
      {((showCarousel && carouselFailed) || retryFocused) && (
        <Button
          className="partner-carousel-retry"
          type="button"
          title="Retry partner carousel"
          onFocus={() => setRetryFocused(true)}
          onBlur={() => setRetryFocused(false)}
          onClick={() => setCarouselFailed(false)}
        />
      )}
    </PartnerItemWrapper>
  );
};

export default Projects;
