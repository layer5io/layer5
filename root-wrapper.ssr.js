import Code from "./src/components/CodeBlock";
import CTA_ImageOnly from "./src/components/Call-To-Actions/CTA_ImageOnly";
import CTA_FullWidth from "./src/components/Call-To-Actions/CTA_FullWidth";
import CTA_Bottom from "./src/components/Call-To-Actions/CTA_Bottom";
import { createWrapRootElement } from "./root-wrapper.shared";

export const wrapRootElement = createWrapRootElement({
  Code,
  CTA_ImageOnly,
  CTA_FullWidth,
  CTA_Bottom,
});
