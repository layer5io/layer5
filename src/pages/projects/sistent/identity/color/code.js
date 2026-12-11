import React from "react";
import ColorCode from "../../../../../sections/Projects/Sistent/identity/color/code";
import SEO from "../../../../../components/seo";
import seoImage from "../../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const ColorCodePage = () => {
  return <ColorCode />;
};

export default ColorCodePage;

export const Head = () => {
  return (
    <SEO
      title="Color Code - Sistent"
      description="Code reference for color in the Sistent design system."
      image={seoImage}
    />
  );
};
