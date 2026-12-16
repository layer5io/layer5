import React from "react";
import loadable from "@loadable/component";
import styled from "styled-components";
import { createWrapRootElement } from "./root-wrapper.shared";

const RELOAD_GUARD_KEY = "layer5:mdx-preload-reload-at";
const RELOAD_COOLDOWN_MS = 60_000;

class DeferredErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
    this.handleOnline = this.handleOnline.bind(this);
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidMount() {
    if (typeof window !== "undefined") {
      window.addEventListener("online", this.handleOnline);
    }
  }

  componentWillUnmount() {
    if (typeof window !== "undefined") {
      window.removeEventListener("online", this.handleOnline);
    }
  }

  handleOnline() {
    if (this.state.hasError && this.props.onRetry) {
      this.setState({ hasError: false });
      this.props.onRetry();
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <>
          {this.props.fallback}
          {this.props.onRetry && (
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onRetry();
              }}
              style={{
                marginTop: "0.5rem",
                padding: "0.25rem 0.625rem",
                fontSize: "0.875rem",
                cursor: "pointer",
              }}
            >
              Retry loading content
            </button>
          )}
        </>
      );
    }
    return this.props.children;
  }
}

// Keep CodeBlock (prism-react-renderer) and MDX-only CTA components out of the
// initial app bundle; pages without fenced code or CTAs never download or parse them.
function createDeferredComponent(loader, defaultFallback = null) {
  let Loaded = null;
  let inFlight = null;

  const loadWithRetry = (attempts = 3) => {
    if (Loaded) return Promise.resolve({ default: Loaded });
    if (inFlight) return inFlight;

    const attemptLoad = (remaining) =>
      Promise.resolve()
        .then(() => loader())
        .then((mod) => {
          Loaded = mod.default || mod;
          inFlight = null;
          return mod;
        })
        .catch((err) => {
          if (remaining <= 1) {
            inFlight = null;
            throw err;
          }
          return new Promise((resolve) => setTimeout(resolve, 250)).then(() =>
            attemptLoad(remaining - 1),
          );
        });

    inFlight = attemptLoad(attempts);
    return inFlight;
  };

  const InitialLoadable = loadable(() => loadWithRetry());
  const Deferred = ({ fallback = defaultFallback, ...props }) => {
    const [retryCount, setRetryCount] = React.useState(0);
    const ActiveLoadable = React.useMemo(
      () =>
        retryCount === 0 ? InitialLoadable : loadable(() => loadWithRetry()),
      [retryCount],
    );

    if (Loaded) {
      return <Loaded {...props} />;
    }

    return (
      <DeferredErrorBoundary
        fallback={fallback}
        onRetry={() => setRetryCount((count) => count + 1)}
      >
        <ActiveLoadable fallback={fallback} {...props} />
      </DeferredErrorBoundary>
    );
  };

  Deferred.preload = (attempts = 3) => loadWithRetry(attempts);
  return Deferred;
}

const CTA_ImageOnlyPlaceholder = styled.div`
  float: right;
  width: 20rem;
  height: 15rem;
  margin-left: 0.5rem;

  @media screen and (max-width: 500px) {
    float: none;
    margin: 1.5rem auto;
  }
`;

const CTA_FullWidthPlaceholder = styled.div`
  width: 98%;
  height: 16rem;
  margin: 1.5rem auto;
  padding: 1rem;

  @media screen and (max-width: 699px) {
    width: 18rem;
    height: auto;
  }
`;

const CTA_BottomPlaceholder = styled.div`
  width: 98%;
  height: 16rem;
  margin: 2rem auto 1.5rem;

  @media (max-width: 507px) {
    height: auto;
  }
`;

const Code = createDeferredComponent(
  () => import("./src/components/CodeBlock"),
);
const CTA_ImageOnly = createDeferredComponent(
  () => import("./src/components/Call-To-Actions/CTA_ImageOnly"),
  <CTA_ImageOnlyPlaceholder aria-hidden="true" />,
);
const CTA_FullWidth = createDeferredComponent(
  () => import("./src/components/Call-To-Actions/CTA_FullWidth"),
  <CTA_FullWidthPlaceholder aria-hidden="true" />,
);
const CTA_Bottom = createDeferredComponent(
  () => import("./src/components/Call-To-Actions/CTA_Bottom"),
  <CTA_BottomPlaceholder aria-hidden="true" />,
);

const DEFERRED_SELECTORS = [
  [".prism-code, .show-code", Code],
  ["[data-mdx-defer='cta-imageonly']", CTA_ImageOnly],
  ["[data-mdx-defer='cta-fullwidth']", CTA_FullWidth],
  ["[data-mdx-defer='cta-bottom']", CTA_Bottom],
];

function scheduleBoundedStartupRecovery() {
  if (typeof window === "undefined") return;

  const triggerReload = () => {
    try {
      window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors so connectivity-restored reloads still proceed.
    }
    window.location.reload();
  };

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    window.addEventListener("online", triggerReload, { once: true });
    return;
  }

  try {
    const now = Date.now();
    const lastReloadAt = Number(
      window.sessionStorage.getItem(RELOAD_GUARD_KEY) || 0,
    );
    if (
      Number.isFinite(lastReloadAt) &&
      now - lastReloadAt < RELOAD_COOLDOWN_MS
    ) {
      // Already reloaded recently; wait for connectivity recovery instead of looping.
      window.addEventListener("online", triggerReload, { once: true });
      return;
    }
  } catch {
    // Wait for connectivity recovery when storage is restricted instead of looping.
    window.addEventListener("online", triggerReload, { once: true });
    return;
  }

  triggerReload();
}

/**
 * Preloads only the deferred MDX chunks already present in SSR HTML before React
 * hydrates so static code blocks and CTAs hydrate without mismatch, while pages
 * without them pay zero download or parse cost.
 */
export const preloadDeferredMdxComponents = () => {
  if (typeof document === "undefined") return undefined;
  const tasks = [];
  for (const [selector, component] of DEFERRED_SELECTORS) {
    if (document.querySelector(selector)) {
      tasks.push(component.preload());
    }
  }
  if (!tasks.length) return undefined;
  return Promise.all(tasks).catch((err) => {
    scheduleBoundedStartupRecovery();
    // Keep rejecting so Gatsby does not hydrate unloaded placeholders over SSR HTML.
    throw err;
  });
};

export const wrapRootElement = createWrapRootElement({
  Code,
  CTA_ImageOnly,
  CTA_FullWidth,
  CTA_Bottom,
});
