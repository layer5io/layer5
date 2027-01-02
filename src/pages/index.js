import React from "react";

import SEO from "../components/seo";
import Partners from "../sections/Home/Partners-home";
import Banner from "../sections/Home/Banner";
import loadable from "@loadable/component";
import CornerPopup from "../components/Corner-popup";
import videoThumbnail from "../sections/Home/Banner-4/meshery-infrastructure-as-diagram.webp";
const CloudNativeManagement = loadable(() => import("../sections/Home/CloudNativeManagement"));
const SubscribeSection = loadable(() => import("../sections/subscribe/subscribe"));
// const ServiceMeshFocussed = loadable(() => import("../sections/Home/Service-mesh-focussed"));
const RotationalCaseStudyBanner = loadable(() => import("../components/Case-study-banner/RotationalCaseStudyBanner"));
// const EngineerEnabler = loadable(() => import("../sections/Home/Engineer-enabler"));
// const SoSpecial = loadable(() => import("../sections/Home/So-Special-Section"));
const MesheryIntegration = loadable(() => import("../sections/Meshery/Meshery-integrations"));
const FeaturesContainer = loadable(() => import("../sections/Home/FeaturesContainer"));

// import { IoMdClose } from "@react-icons/all-files/io/IoMdClose";


const IndexPage = () => {
  return (
    <>
      <Banner />
      <FeaturesContainer fallback={<div style={{ minHeight: "100vh" }} aria-hidden="true" />} />
      <Partners />
      <CornerPopup/>
      {/* <ServiceMeshManagement /> */}
      <CloudNativeManagement />
      <MesheryIntegration  />
      {/* <Statement /> */}
      {/* <AppScreens /> */}
      {/* <Pricing /> */}
      {/* <Testimonial /> */}
      {/* <Getapp /> */}
      {/* <News /> */}
      {/* <Faq category = "all"/> */}
      {/*<ContactCard />*/}
      {/* <SoSpecial  /> */}
      {/* <CloudNativeLeaders /> */}
      <RotationalCaseStudyBanner />
      {/* <ServiceMeshFocussed bookName={"enterprise-path"} /> */}
      {/* <EngineerEnabler /> */}
      <SubscribeSection />

    </>
  );
};
export const Head = () => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Corporation",
    "name": "Layer5",
    "url": "https://layer5.io/",
    "logo": "https://layer5.io/images/layer5-gradient.webp",
    "sameAs": [
      "https://twitter.com/layer5",
      "https://www.linkedin.com/company/layer5/",
      "https://github.com/layer5io",
      "https://www.youtube.com/c/Layer5io?sub_confirmation=1"
    ]
  };
  return (
    <SEO title="Layer5" description="Layer5 is the steward of the Meshery and creator of Kanvas, the collaborative canvas for cloud-native infrastructure. We bridge the gap between design and operation, allowing engineers to create, configure, and deploy orchestratable diagrams in real time. Whether managing Kubernetes or multi-cloud environments, Layer5 provides the tooling needed to oversee modern infrastructure with confidence."
      schemaMarkup={schema}
    >
      <link rel="preload" as="image" href={videoThumbnail} media="(min-width: 768px)" fetchpriority="high" />
    </SEO>
  );
};
export default IndexPage;
