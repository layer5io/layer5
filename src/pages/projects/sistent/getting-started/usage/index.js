import React from "react";
import SistentUsage from "../../../../../sections/Projects/Sistent/getting-started/usage";
import SEO from "../../../../../components/seo";
import seoImage from "../../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const SistentUsagePage = () => {
  return <SistentUsage />;
};

export default SistentUsagePage;

export const Head = () => {
  return (
    <SEO
      title="Usage Guide - Sistent"
      description="How to use Sistent in your project, including theme provider setup."
      image={seoImage}
    />
  );
};
