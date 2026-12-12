import React from "react";
import { SpacingGuidance } from "../../../../../sections/Projects/Sistent/identity/spacing/guidance";
import SEO from "../../../../../components/seo";
import seoImage from "../../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const SpacingGuidancePage = () => {
  return <SpacingGuidance />;
};

export default SpacingGuidancePage;

export const Head = () => {
  return (
    <SEO
      title="Spacing Guidance - Sistent"
      description="Guidance on using spacing in the Sistent design system."
      image={seoImage}
    />
  );
};
