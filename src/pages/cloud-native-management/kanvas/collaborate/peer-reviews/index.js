import React from "react";
import Comments from "../../../../../sections/Comments";
import SEO from "../../../../../components/seo";

const CommentsPage = () => {
  return (
    <Comments/>
  );
};

export default CommentsPage;

export const Head = () => {
  return (
    <SEO
      title="Brainstorm with Comments"
      description="Use comments for effective design reviews and real-time collaboration in Kanvas."
    />
  );
};
