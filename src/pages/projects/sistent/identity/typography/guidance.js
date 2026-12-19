import React from "react";
import TypographyGuidance from "../../../../../sections/Projects/Sistent/identity/typography/guidance";
import SEO from "../../../../../components/seo";
import seoImage from "../../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const TypographyGuidancePage = () => {
  return <TypographyGuidance />;
};

export default TypographyGuidancePage;

export const Head = () => {
  return (
    <SEO
      title="Typography Guidance - Sistent"
      description="Guidance on using typography in the Sistent design system."
      image={seoImage}
    />
  );
};
