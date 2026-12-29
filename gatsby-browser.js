import "./fonts.css";
import { isSidebarPush } from "./src/components/Animated-steps-list/sidebar-navigation";

const GETTING_STARTED_PATH = "/cloud-native-management/meshery/getting-started";
const GETTING_STARTED_STEP_HASHES = ["#install", "#patterns", "#performance"];

const isGettingStartedStep = ({ pathname, hash }) =>
  pathname.replace(/\/$/, "") === GETTING_STARTED_PATH &&
  GETTING_STARTED_STEP_HASHES.includes(hash);

export const disableCorePrefetching = () =>
  process.env.NODE_ENV === "development";

export const shouldUpdateScroll = ({ prevRouterProps, routerProps }) => {
  const { location } = routerProps;
  return !(
    isSidebarPush(location) &&
    prevRouterProps?.location.pathname === location.pathname &&
    prevRouterProps.location.search === location.search &&
    isGettingStartedStep(location)
  );
};

export const onPreRouteUpdate = ({ location }) => {
  if (isGettingStartedStep(location)) {
    // gatsby-plugin-anchor-links otherwise starts a second animation with its
    // global -50px offset. These steps handle their own offset and focus.
    // The plugin consumes and clears this override in onRouteUpdate.
    window.gatsby_scroll_hash = "none";
  }
};

const STORAGE_KEY = "cookie_consent";

document.addEventListener("DOMContentLoaded", () => {
  /** init gtm after 3500 seconds - this could be adjusted */
  setTimeout(initGTM, 3500);
});
document.addEventListener("scroll", initGTMOnEvent);
document.addEventListener("mousemove", initGTMOnEvent);
document.addEventListener("touchstart", initGTMOnEvent);
function initGTMOnEvent(event) {
  initGTM();

  if (window.gtmDidInit) {
    event.currentTarget.removeEventListener(event.type, initGTMOnEvent);
  }
}

function hasGTMConsent() {
  return localStorage.getItem(STORAGE_KEY) === "accepted";
}
function initGTM() {
  if (!hasGTMConsent()) {
    return false;
  }

  if (window.gtmDidInit) {
    return false;
  }
  window.gtmDidInit = true; // flag to ensure script does not get added to DOM more than once.
  const script = document.createElement("script");
  script.type = "text/javascript";
  script.async = true;
  // ensure PageViews is always tracked (on script load)
  script.onload = () => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: "gtm.js",
      "gtm.start": new Date().getTime(),
      "gtm.uniqueEventId": 0,
    });
  };
  script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-PS26QB9";
  document.head.appendChild(script);
}

function handleConsentChange(consent) {
  if (consent === "accepted") {
    initGTM();
  } else if (window.gtmDidInit) {
    // GTM can't be unloaded once running, so reload to stop it.
    window.location.reload();
  }
}

window.addEventListener("cookie-consent-changed", (event) => {
  handleConsentChange(event.detail);
});
// A choice made in another tab only reaches this one through the storage event.
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) {
    handleConsentChange(event.newValue);
  }
});

import { preloadDeferredMdxComponents, wrapRootElement } from "./root-wrapper";

export const onClientEntry = () => preloadDeferredMdxComponents();
export { wrapRootElement };
export { wrapPageElement } from "./page-wrapper";
