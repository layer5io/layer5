import React from "react";
import loadable from "@loadable/component";
const IntegrationsGrid = loadable(() => import("./IntegrationsGrid"));
// FAQ is large (it brings in shared UI components) and is not shown on the
// homepage, so load it only when it is rendered.
const FAQ = loadable(() => import("../../General/Faq"));
import { IntegrationsWrapper } from "./Integration.style";
import Card from "./Card";
import { Location } from "@reach/router";
import { withPrefix } from "gatsby";
import Button from "../../../reusecore/Button";
import CaseStudyBanner from "../../../components/Case-study-banner";

const Integrations = () => {
  return (
    <IntegrationsWrapper>
      <Location>
        {({ location }) => {
          if (location.pathname !== withPrefix("/")) {
            return (
              <>
                <IntegrationsGrid count={"All"} />
                <Card />
                <CaseStudyBanner caseStudy="hpe" />
                <FAQ category={["Meshery"]} subcategory={["Integrations"]} />
              </>
            );
          } else {
            return (
              <>
                <IntegrationsGrid count={13} />
                <div style={{ marginTop: "20px" }}>
                  <Button
                    className="seeAllBtn"
                    $primary
                    title={"See All"}
                    $url="cloud-native-management/meshery/integrations/"
                  />
                </div>
              </>
            );
          }
        }}
      </Location>
    </IntegrationsWrapper>
  );
};

export default Integrations;
