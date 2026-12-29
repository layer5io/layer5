import React, { useState } from "react";
// Libraries
// Components
import SEO from "../../components/seo";

import MultipleMembers from "../../sections/Community/Members-grid/MemberList";
import Dropdown from "../../sections/Community/Members-grid/Dropdown";
import { getNextMemberSelection } from "../../sections/Community/Members-grid/memberSelection";
// Assets + Icons
import lighttheme from "../../theme/app/themeStyles";
import writerIcon from "../../assets/images/writer-program/writer-program-badge.svg";
import communityIcon from "../../assets/images/community/community-green.svg";
import hubIcon from "../../assets/images/image-hub/layer5-image-hub.svg";
import icon5 from "../../assets/images/layer5/5 icon/svg/light/5-light-no-trim.svg";
import meshmateIcon from "../../assets/images/meshmate/meshmate-icon.svg";
import hawkIcon from "../../assets/images/nighthawk/icon-only/SVG/nighthawk-logo.svg";
import landscapeIcon from "../../assets/images/landscape/layer5_landscape_green.svg";
import mesheryIcon from "../../assets/images/meshery/icon-only/meshery-logo-light.svg";
import mesheryOpIcon from "../../assets/images/meshery-operator/meshery-operator-dark.svg";
import smpIcon from "../../assets/images/service-mesh-performance/icon/smp-dark.svg";
import inactiveIcon from "../../assets/images/status/inactive.webp";
import activeIcon from "../../assets/images/status/active.webp";
import patternsIcon from "../../assets/images/service-mesh-patterns/service-mesh-pattern.svg";
import uiuxrIcon from "../../assets/images/uiuxr/uiuxr.svg";
import docsIcon from "../../assets/images/docs/docs.svg";
import dockerExtensionIcon from "../../assets/images/docker-extension/docker-extension-meshery-logo.svg";
import mesheryCatalogIcon from "../../assets/images/meshery/meshery-catalog.svg";
import kanvasIcon from "../../assets/images/kanvas/badges/kanvas.svg";
import sistentIcon from "../../assets/images/sistent/badges/sistent-contributor.svg";
/**
 * Array containing a list of categories to be shown in the dropdown.
 */
const options = [
  {
    label: "BADGES",
    value: "",
    color: lighttheme.linkColor,
    icon: null,
    className: "category",
  },
  {
    label: "Community",
    value: "community",
    color: lighttheme.linkColor,
    icon: communityIcon,
    className: "allOptions",
  },
  {
    label: "Writer",
    value: "writer",
    color: lighttheme.linkColor,
    icon: writerIcon,
    className: "allOptions",
  },
  {
    label: "Landscape",
    value: "landscape",
    color: lighttheme.linkColor,
    icon: landscapeIcon,
    className: "allOptions",
  },
  {
    label: "Docker Extension",
    value: "docker-extension",
    color: lighttheme.linkColor,
    icon: dockerExtensionIcon,
    className: "allOptions",
  },
  {
    label: "Image Hub",
    value: "image-hub",
    color: lighttheme.linkColor,
    icon: hubIcon,
    className: "allOptions",
  },
  {
    label: "Docs",
    value: "docs",
    color: lighttheme.linkColor,
    icon: docsIcon,
    className: "allOptions",
  },
  {
    label: "Meshery",
    value: "meshery",
    color: lighttheme.linkColor,
    icon: mesheryIcon,
    className: "allOptions",
  },
  {
    label: "Meshery Catalog",
    value: "meshery-catalog",
    color: lighttheme.linkColor,
    icon: mesheryCatalogIcon,
    className: "allOptions",
  },
  {
    label: "Meshery Operator",
    value: "meshery-operator",
    color: lighttheme.linkColor,
    icon: mesheryOpIcon,
    className: "allOptions",
  },
  {
    label: "Kanvas",
    value: "kanvas",
    color: lighttheme.linkColor,
    icon: kanvasIcon,
    className: "allOptions",
  },
  {
    label: "Sistent",
    value: "sistent",
    color: lighttheme.linkColor,
    icon: sistentIcon,
    className: "allOptions",
  },
  {
    label: "Cloud Native Performance",
    value: "smp",
    color: lighttheme.linkColor,
    icon: smpIcon,
    className: "allOptions",
  },
  {
    label: "Nighthawk",
    value: "nighthawk",
    color: lighttheme.linkColor,
    icon: hawkIcon,
    className: "allOptions",
  },
  {
    label: "Cloud Native Patterns",
    value: "patterns",
    color: lighttheme.linkColor,
    icon: patternsIcon,
    className: "allOptions",
  },
  {
    label: "UI/UX'er",
    value: "ui-ux",
    color: lighttheme.linkColor,
    icon: uiuxrIcon,
    className: "allOptions",
  },
  {
    label: "Employee",
    value: "employee",
    color: lighttheme.linkColor,
    icon: icon5,
    className: "allOptions",
  },
  {
    label: "STATUS",
    value: "",
    color: lighttheme.linkColor,
    icon: null,
    className: "category",
  },
  {
    label: "All Members",
    value: "all",
    color: lighttheme.linkColor,
    icon: null,
    className: "allOptions",
  },
  {
    label: "Active",
    value: "active",
    color: lighttheme.linkColor,
    icon: activeIcon,
    className: "allOptions",
  },
  {
    label: "Inactive",
    value: "inactive",
    color: lighttheme.linkColor,
    icon: inactiveIcon,
    className: "allOptions",
  },
  {
    label: "ROLE",
    value: "",
    color: lighttheme.linkColor,
    icon: null,
    className: "category",
  },
  {
    label: "Maintainers",
    value: "maintainers",
    color: lighttheme.linkColor,
    icon: icon5,
    className: "allOptions",
  },
  {
    label: "Meshmates",
    value: "meshmates",
    color: lighttheme.linkColor,
    icon: meshmateIcon,
    className: "allOptions",
  },
  {
    label: "Community Managers",
    value: "community_managers",
    color: lighttheme.linkColor,
    icon: communityIcon,
    className: "allOptions",
  },
].map((obj) => ({
  ...obj,
  isDisabled: obj.value === "",
  color: `${obj.color}`,
  icon: obj.icon && `url(${obj.icon})`,
}));
const activeMember = options.find(({ value }) => value === "active");

const MembersPage = () => {
  /**
   * state storing the currently selected categories.
   */
  const [members, setMembers] = useState(activeMember ? [activeMember] : []);
  const handleChange = (selection, actionMeta) => {
    setMembers(getNextMemberSelection(selection, actionMeta));
  };
  return (
    <>
      <Dropdown
        options={options}
        members={members}
        handleChange={handleChange}
      />
      <MultipleMembers members={members} />
    </>
  );
};
export default MembersPage;
export const Head = () => {
  return (
    <SEO
      title="Members"
      description="An award-winning open source community with a warm and welcoming collection of contributors."
    />
  );
};
