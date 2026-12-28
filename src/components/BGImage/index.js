import React from "react";
import { BGWrapper, FakeBGImg, FakeBGImgStatic, Content } from "./BGImage.styles";


/**
 * Renders a mobile-only background image (< 768px) behind `children`.
 * `BGImage.styles.js` hides both `FakeBGImg` and `FakeBGImgStatic` at
 * `@media (min-width: 768px)`, so `mobileSrc` (or legacy `src`) is gated
 * through `<source media="(max-width: 767px)">` to avoid downloading it on desktop.
 */
const BGImg = ({ image, src, mobileSrc, title, className, children }) => {
  const mobileImageSrc = mobileSrc || src;

  return (
    <BGWrapper>
      <Content className={className}>{children}</Content>
      {mobileImageSrc ? (
        <picture>
          <source media="(max-width: 767px)" srcSet={mobileImageSrc} />
          <FakeBGImgStatic
            loading="lazy"
            decoding="async"
            src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
            title={title}
            alt=""
          />
        </picture>
      ) : (
        <FakeBGImg loading="eager" placeholder="none" image={image} title={title} alt=""/>
      )}
    </BGWrapper>
  );
};

export default BGImg;
