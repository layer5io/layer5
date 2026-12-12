import React from "react";
import SistentInstallation from "../../../../../sections/Projects/Sistent/getting-started/installation";
import SEO from "../../../../../components/seo";
import seoImage from "../../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const SistentInstallationPage = () => {
  return <SistentInstallation />;
};

export default SistentInstallationPage;

export const Head = () => {
  return (
    <SEO
      title="Installation - Sistent"
      description="How to install the Sistent design system in your project."
      image={seoImage}
    />
  );
};
