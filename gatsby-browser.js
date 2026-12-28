import "./fonts.css";

export const disableCorePrefetching = () =>
  process.env.NODE_ENV === "development";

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

import {
  preloadDeferredMdxComponents,
  wrapRootElement,
} from "./root-wrapper";

export const onClientEntry = () => preloadDeferredMdxComponents();
export { wrapRootElement };
export { wrapPageElement } from "./page-wrapper";
