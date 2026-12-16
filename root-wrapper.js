import React from "react";
import loadable from "@loadable/component";
import styled from "styled-components";
import { createWrapRootElement } from "./root-wrapper.shared";

// Keep CodeBlock (prism-react-renderer) and MDX-only CTA components out of the
// initial app bundle; pages without fenced code or CTAs never download or parse them.
function createDeferredComponent(loader, defaultFallback = null) {
  let Loaded = null;
  const load = () => {
    if (Loaded) return Promise.resolve({ default: Loaded });
    return Promise.resolve(loader()).then((mod) => {
      Loaded = mod.default || mod;
      return mod;
    });
  };
  const LoadableComponent = loadable(load);
  const Deferred = ({ fallback = defaultFallback, ...props }) =>
    Loaded ? (
      <Loaded {...props} />
    ) : (
      <LoadableComponent fallback={fallback} {...props} />
    );
  Deferred.preload = (attempts = 3) =>
    load().catch((err) => {
      if (attempts <= 1) throw err;
      return new Promise((resolve) => setTimeout(resolve, 250)).then(() =>
        Deferred.preload(attempts - 1),
      );
    });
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
  ['[data-mdx-defer="cta-imageonly"]', CTA_ImageOnly],
  ['[data-mdx-defer="cta-fullwidth"]', CTA_FullWidth],
  ['[data-mdx-defer="cta-bottom"]', CTA_Bottom],
];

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
  // Propagate fatal preload exhaustion so Gatsby keeps static SSR HTML intact
  // rather than hydrating null over SSR-rendered code blocks or CTAs.
  return tasks.length ? Promise.all(tasks) : undefined;
};

export const wrapRootElement = createWrapRootElement({
  Code,
  CTA_ImageOnly,
  CTA_FullWidth,
  CTA_Bottom,
});
