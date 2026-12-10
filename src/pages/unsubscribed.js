import React from "react";
import SEO from "../components/seo";


import Unsubscribed from "../sections/unsubscribed/unsubscribed";
const UnsubscribedSection = () => {
  return (
    <>
      <Unsubscribed />

    </>
  );
};
export default UnsubscribedSection;
export const Head = () => {
  return <SEO title="Cloud Native Newsletter" description="The Layer5 Newsletter" />;
};
