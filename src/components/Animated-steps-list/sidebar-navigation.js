import { globalHistory } from "@gatsbyjs/reach-router";

export const stepVisibilityThreshold = 0.4;

let sidebarPushKey;

globalHistory.listen(({ action, location }) => {
  sidebarPushKey = action === "PUSH" && location.state?.mesheryStepNavigation
    ? location.key
    : undefined;
});

export const isSidebarPush = (location) =>
  sidebarPushKey !== undefined && sidebarPushKey === location.key;
