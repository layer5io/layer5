import React from "react";
import SistentTokens from "../../../../../sections/Projects/Sistent/getting-started/tokens";
import SEO from "../../../../../components/seo";
import seoImage from "../../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const SistentTokensPage = () => {
  return <SistentTokens />;
};

export default SistentTokensPage;

export const Head = () => {
  return (
    <SEO
      title="Design Tokens - Sistent"
      description="An overview of Sistent design tokens and how to access them."
      image={seoImage}
    />
  );
};
