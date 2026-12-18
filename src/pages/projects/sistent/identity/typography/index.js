import React from "react";
import SistentTypography from "../../../../../sections/Projects/Sistent/identity/typography";
import SEO from "../../../../../components/seo";
import seoImage from "../../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const SistentTypographyPage = () => {
  return <SistentTypography />;
};

export default SistentTypographyPage;

export const Head = () => {
  return (
    <SEO
      title="Typography - Sistent"
      description="Typography overview for the Sistent design system."
      image={seoImage}
    />
  );
};
