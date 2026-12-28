import React from "react";
import SistentAbout from "../../../../../sections/Projects/Sistent/getting-started/about";
import SEO from "../../../../../components/seo";
import seoImage from "../../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const SistentAboutPage = () => {
  return <SistentAbout />;
};

export default SistentAboutPage;

export const Head = () => {
  return (
    <SEO
      title="About Sistent"
      description="About Sistent, the design system for Layer5 projects, and how to get started."
      image={seoImage}
    />
  );
};
