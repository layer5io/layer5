import React from "react";
import SistentIdentitySpacing from "../../../../../sections/Projects/Sistent/identity/spacing/index";
import SEO from "../../../../../components/seo";
import seoImage from "../../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const IdentitySpacingPage = () => {
  return <SistentIdentitySpacing />;
};

export default IdentitySpacingPage;

export const Head = () => {
  return (
    <SEO
      title="Spacing - Sistent"
      description="Spacing overview for the Sistent design system."
      image={seoImage}
    />
  );
};
