import React from "react";
import  SpacingCode  from "../../../../../sections/Projects/Sistent/identity/spacing/code";
import SEO from "../../../../../components/seo";
import seoImage from "../../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const SpacingCodePage = () => {
  return <SpacingCode />;
};

export default SpacingCodePage;

export const Head = () => {
  return (
    <SEO
      title="Spacing Code - Sistent"
      description="Code reference for spacing in the Sistent design system."
      image={seoImage}
    />
  );
};
