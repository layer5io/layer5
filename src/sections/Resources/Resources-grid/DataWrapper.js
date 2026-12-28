import React from "react";

// Libraries
import { useStaticQuery, graphql } from "gatsby";
import LitePlaceholder from "../../../templates/lite-placeholder";

const DataWrapper = (WrappedComponent) => {
  return (props) => {
    const data = useStaticQuery(graphql`
      query allResourcesAndAllResources {
        allMdx(
          sort: { frontmatter: { date: DESC } }
          filter: {
            fields: {
              collection: { in: ["blog", "resources", "news", "events"] }
            }
            frontmatter: { published: { eq: true }, resource: { eq: true } }
          }
        ) {
          nodes {
            id
            frontmatter {
              title
              # Fetch ISO 8601 date for client-side "Recent" sorting in Resources-grid/index.js
              date(formatString: "YYYY-MM-DDTHH:mm:ssZ")
              type
              eurl
              technology
              product
              mesh
              thumbnail {
                childImageSharp {
                  gatsbyImageData(width: 480, layout: CONSTRAINED)
                }
                extension
                publicURL
              }
              darkthumbnail {
                childImageSharp {
                  gatsbyImageData(width: 480, layout: CONSTRAINED)
                }
                extension
                publicURL
              }
            }
            fields {
              slug
              dateForSort
            }
          }
        }
      }
    `);

    if (data.allMdx.nodes.length === 0) {
      return (
        <LitePlaceholder
          pageContext={{
            heading: "Resources disabled in lite mode",
            description:
              "The default lightweight build skips the resources collection to reduce local memory consumption.",
          }}
        />
      );
    }

    return <WrappedComponent allResources={data} {...props} />;
  };
};

export default DataWrapper;
