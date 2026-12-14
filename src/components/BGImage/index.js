import React from "react";
import { BGWrapper, FakeBGImg, FakeBGImgStatic, Content } from "./BGImage.styles";


const BGImg = ({ image, src, title, className, children }) => {
  return (
    <BGWrapper>
      <Content className={className}>{children}</Content>
      {src ? (
        <picture>
          <source media="(max-width: 767px)" srcSet={src} />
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
