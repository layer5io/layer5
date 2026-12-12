import React from "react";
import SistentIdentityColor from "../../../../../sections/Projects/Sistent/identity/color";
import SEO from "../../../../../components/seo";
import seoImage from "../../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const SistentIdentityColorPage = () => {
  return <SistentIdentityColor />;
};

export default SistentIdentityColorPage;

export const Head = () => {
  return (
    <SEO
      title="Color - Sistent"
      description="Color overview for the Sistent design system."
      image={seoImage}
    />
  );
};
