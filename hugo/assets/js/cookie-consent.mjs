export const CONSENT_KEY = "cookie_consent";

export function normalizeConsent(value) {
  return value === "accepted" || value === "declined" ? value : null;
}

export function canLoadGtm({ isProduction, gtmId, consent }) {
  return Boolean(
    isProduction
    && typeof gtmId === "string"
    && /^GTM-[A-Z0-9]+$/i.test(gtmId.trim())
    && consent === "accepted",
  );
}

function initializeCookieConsent() {
  const root = document.querySelector("[data-cookie-consent-root]");
  if (!root) return;

  const banner = root.querySelector("[data-cookie-banner]");
  const isProduction = root.dataset.analyticsProduction === "true";
  const gtmId = root.dataset.gtmId || "";
  let memoryConsent;
  let gtmLoaded = Boolean(document.querySelector("script[data-layer5-gtm]") || window.gtmDidInit);

  const storageGet = (key) => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const storageSet = (key, value) => {
    try {
      window.localStorage.setItem(key, value); return true;
    } catch {
      return false;
    }
  };

  const currentConsent = () => (
    memoryConsent === undefined ? normalizeConsent(storageGet(CONSENT_KEY)) : memoryConsent
  );

  const syncControls = () => {
    const consent = currentConsent();
    if (banner) banner.hidden = consent !== null;
    return consent;
  };

  const injectGtm = () => {
    const consent = currentConsent();
    if (gtmLoaded || !canLoadGtm({ isProduction, gtmId, consent })) return false;

    gtmLoaded = true;
    window.gtmDidInit = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

    const script = document.createElement("script");
    script.async = true;
    script.dataset.layer5Gtm = "true";
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId.trim())}`;
    document.head.appendChild(script);
    return true;
  };

  const syncGtm = () => {
    const consent = currentConsent();
    if (canLoadGtm({ isProduction, gtmId, consent })) {
      injectGtm();
    } else if (gtmLoaded) {
      // A loaded third-party script cannot be unloaded reliably. Reloading starts
      // a clean page where the consent gate prevents another GTM request.
      window.location.reload();
    }
  };

  const openPreferences = () => {
    if (!banner) return;
    banner.hidden = false;
    window.setTimeout(() => banner.querySelector("button")?.focus(), 0);
  };

  const persistConsent = (consent) => {
    memoryConsent = consent;
    storageSet(CONSENT_KEY, consent);
    window.dispatchEvent(new CustomEvent("cookie-consent-changed", { detail: consent }));
    syncControls();
    syncGtm();
  };

  root.querySelectorAll("[data-cookie-accept]").forEach((button) => {
    button.addEventListener("click", () => persistConsent("accepted"));
  });
  root.querySelectorAll("[data-cookie-reject]").forEach((button) => {
    button.addEventListener("click", () => persistConsent("declined"));
  });
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest?.("[data-cookie-settings]");
    if (!trigger) return;
    event.preventDefault();
    openPreferences();
  });
  // Keep the Gatsby footer event contract while Hugo's footer is migrated.
  window.addEventListener("open-cookie-settings", openPreferences);

  window.addEventListener("storage", (event) => {
    if (event.key !== CONSENT_KEY) return;
    memoryConsent = undefined;
    syncControls();
    syncGtm();
  });

  const publicApi = Object.freeze({
    openPreferences,
    getConsent: currentConsent,
    setConsent: (consent) => {
      const normalized = normalizeConsent(consent);
      if (normalized) persistConsent(normalized);
    },
  });
  window.layer5CookieConsent = publicApi;
  window.openCookieSettings = publicApi.openPreferences;

  syncControls();
  syncGtm();
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initializeCookieConsent, { once: true });
  else initializeCookieConsent();
}
