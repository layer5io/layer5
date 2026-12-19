import React, { useState, useEffect, useMemo } from "react";
import { navigate } from "gatsby";
import { useLocation } from "@gatsbyjs/reach-router";
import { isSidebarPush, stepVisibilityThreshold } from "./sidebar-navigation";
import useScrollPosition from "./scroll-position";
import StepsList from "./Steps-list";
import StepsIndicator from "./Steps-indicator";
import AnimatedTerminal from "../Animated-terminal";
import FramedTerminal from "../Animated-terminal/Framed-terminal";
import { AnimatedStepsListWrapper } from "./AnimatedStepsList.style";

// The breakpoints where the next step of each animation triggers
const breakpoints = [0, 300, 800, 1300, 1700];

// The number of pixels before the next breakpoint that the animation should complete
const animationBottomPadding = [0, 180, 180, 50];

const calculateCurrentFrame = (terminalSteps, currentIndex, scrollPosition) => {
  const percentage = Math.min(
    (scrollPosition - breakpoints[currentIndex]) /
        (breakpoints[currentIndex + 1] -
            breakpoints[currentIndex] -
            animationBottomPadding[currentIndex]),
    1
  );
  const currentLines = terminalSteps[currentIndex].lines;
  let totalFrames = 0;
  currentLines.forEach((line) => {
    let frames = line.frames ? line.frames : 1;
    if (Array.isArray(line.code)) {
      totalFrames += line.code.length * frames;
    } else {
      totalFrames += frames;
    }
  });
  return Math.max(0, percentage * (totalFrames - 1));
};

const findVisibleStepIndex = (stepIds) =>
  stepIds.findIndex((id) => {
    const element = document.getElementById(id);
    if (!element) return false;
    const { top, bottom, height } = element.getBoundingClientRect();
    const visibleHeight =
      Math.min(bottom, window.innerHeight) - Math.max(top, 0);
    return height > 0 && visibleHeight / height >= stepVisibilityThreshold;
  });

const AnimatedStepsList = ({ terminalHeroState, steps }) => {
  const location = useLocation();
  const scrollPosition = useScrollPosition();
  const [indicatorIndex, setIndicatorIndex] = useState(0);
  const activeTerminalStateIndex =
        scrollPosition <= 300 ? 0 : indicatorIndex + 1;
  const terminalSteps = [terminalHeroState].concat(
    steps.map((step) => step.terminal)
  );
  const currentFrame = calculateCurrentFrame(
    terminalSteps,
    activeTerminalStateIndex,
    scrollPosition
  );

  // Resolve IDs once so links, targets, and history always use the same value.
  const identifiedSteps = useMemo(
    () =>
      steps.map((step) => ({
        ...step,
        id: step.id || step.name.toLowerCase().trim().replace(/\s+/g, "-"),
      })),
    [steps],
  );
  // Platform selection can recreate step content without changing its targets.
  // Keep that re-render from taking the user's scroll position and focus.
  const stepIdsKey = JSON.stringify(identifiedSteps.map((step) => step.id));

  useEffect(() => {
    const visibleIndex = findVisibleStepIndex(JSON.parse(stepIdsKey));
    if (visibleIndex !== -1) setIndicatorIndex(visibleIndex);
  }, [scrollPosition, stepIdsKey]);

  const scrollToStep = (step, behavior) => {
    const element = document.getElementById(step.id);
    if (!element) return false;

    element.scrollIntoView({ behavior, block: "start" });
    const heading = element.querySelector("h3");
    if (heading) heading.focus({ preventScroll: true });
    return true;
  };

  const handleStepClick = (index) => {
    const step = identifiedSteps[index];
    if (!step) return false;

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? "auto"
      : "smooth";
    if (!document.getElementById(step.id)) return false;

    setIndicatorIndex(index);
    const hash = `#${encodeURIComponent(step.id)}`;
    if (window.location.hash !== hash) {
      navigate(`${window.location.pathname}${window.location.search}${hash}`, {
        state: { ...window.history.state, mesheryStepNavigation: true },
      });
    } else {
      scrollToStep(step, behavior);
    }
    return true;
  };

  useEffect(() => {
    const stepIds = JSON.parse(stepIdsKey);
    let frame;
    const handleHashNavigation = (behavior = "auto") => {
      window.cancelAnimationFrame(frame);
      // Let Gatsby finish its route/history scroll before aligning the heading.
      frame = window.requestAnimationFrame(() => {
        let id;
        try {
          id = decodeURIComponent(window.location.hash.slice(1));
        } catch {
          return;
        }
        if (!id) {
          // Back may restore a manually scrolled, fragment-free URL. Match the
          // observer's visibility threshold instead of always selecting Install.
          const visibleIndex = findVisibleStepIndex(stepIds);
          setIndicatorIndex(visibleIndex === -1 ? 0 : visibleIndex);
          return;
        }
        const index = stepIds.indexOf(id);
        if (index !== -1 && scrollToStep({ id }, behavior)) {
          setIndicatorIndex(index);
        }
      });
    };

    handleHashNavigation(
      isSidebarPush(location) &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "smooth"
        : "auto",
    );
    const handleHistoryNavigation = () => handleHashNavigation();
    window.addEventListener("popstate", handleHistoryNavigation);
    window.addEventListener("hashchange", handleHistoryNavigation);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("popstate", handleHistoryNavigation);
      window.removeEventListener("hashchange", handleHistoryNavigation);
    };
  }, [stepIdsKey, location]);

  return (
    <AnimatedStepsListWrapper>
      <div className="animated-steps-list">
        <div className="indicator-wrapper">
          <StepsIndicator
            steps={identifiedSteps}
            activeIndex={indicatorIndex}
            onItemClick={handleStepClick}
          />
        </div>

        <StepsList
          className="steps-list"
          steps={identifiedSteps}
          onFocusedIndexChanged={(newStep) => {
            setIndicatorIndex(newStep);
          }}
        />

        <div className="terminal-wrapper">
          {activeTerminalStateIndex === 0 ? (
            <AnimatedTerminal
              frameLength={terminalSteps[activeTerminalStateIndex].frameLength}
              loop={terminalSteps[activeTerminalStateIndex].loop}
              lines={terminalSteps[activeTerminalStateIndex].lines}
            />
          ) : (
            <FramedTerminal
              frame={currentFrame}
              lines={terminalSteps[activeTerminalStateIndex].lines}
            />
          )}
        </div>
      </div>
    </AnimatedStepsListWrapper>
  );
};

export default AnimatedStepsList;
