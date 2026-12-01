import React from "react";
import SEO from "../components/seo";


import ContactUnSubscribeSection from "../components/ContactCard-unsubscribe";
import KanvasCTA from "../sections/Kanvas/kanvas-cta";

const UnSubscribeSection = ({ location }) => {
  const params = new URLSearchParams(location && location.search ? location.search : "");
  const token = params.get("token") || "";
  return (
    <>
      <ContactUnSubscribeSection token={token} />
      <KanvasCTA />

    </>
  );
};
export default UnSubscribeSection;
export const Head = () => {
  return <SEO title="Layer5 Newsletter" description="Layer5 Newsletter" />;
};