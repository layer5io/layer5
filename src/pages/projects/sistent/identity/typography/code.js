import React from "react";
import TypographyCode from "../../../../../sections/Projects/Sistent/identity/typography/code";
import SEO from "../../../../../components/seo";
import seoImage from "../../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const TypographyCodePage = () => {
  return <TypographyCode />;
};

export default TypographyCodePage;

export const Head = () => {
  return (
    <SEO
      title="Typography Code - Sistent"
      description="Code reference for typography in the Sistent design system."
      image={seoImage}
    />
  );
};
