import React from "react";
import { graphql } from "gatsby";
import SistentComponents from "../../../../sections/Projects/Sistent/components";
import SEO from "../../../../components/seo";
import seoImage from "../../../../assets/images/sistent/icon-only/sistent-icon-color.png";

const SistentComponentsPage = ({ data }) => {
  return <SistentComponents data={data} />;
};

export const query = graphql`
  query SistentComponentsList {
    allMdx(
      filter: { 
        fields: { 
          collection: { eq: "sistent" }
          pageType: { eq: "overview" }
        }
        frontmatter: { published: { eq: true } }
      }
      sort: { frontmatter: { name: ASC } }
    ) {
      nodes {
        id
        frontmatter {
          name
          description
          component
        }
      }
    }
  }
`;

export default SistentComponentsPage;

export const Head = () => {
  return (
    <SEO
      title="Components - Sistent"
      description="Browse the components of the Sistent design system for Layer5 projects."
      image={seoImage}
    />
  );
};
