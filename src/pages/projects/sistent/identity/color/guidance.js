import React from "react";
import ColorGuidance from "../../../../../sections/Projects/Sistent/identity/color/guidance";
import SEO from "../../../../../components/seo";
import seoImage from "../../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const ColorGuidancePage = () => {
  return <ColorGuidance />;
};

export default ColorGuidancePage;

export const Head = () => {
  return (
    <SEO
      title="Color Guidance - Sistent"
      description="Guidance on using color in the Sistent design system."
      image={seoImage}
    />
  );
};
