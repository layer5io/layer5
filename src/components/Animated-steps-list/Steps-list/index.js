import React, { useRef } from "react";
import { StepsListWrapper } from "./StepsList.style";
import Step from "./Step";

const StepsList = ({ steps, className, onFocusedIndexChanged }) => {
  const viewportStatus = useRef(new Array(steps.length).fill(false));
  const focusedStepIndex = useRef(0);
  return (
    <StepsListWrapper>
      <ul className={`steps-list ${className}`}>
        {steps.map((step, index) => (
          <Step
            key={step.name}
            {...step}
            onInViewStatusChanged={(status) => {
              // Keep simultaneous observer notifications in the same status array.
              viewportStatus.current[index] = status;

              // Calculate the first element in focus, set that as
              // our new focusedStepIndex. If it's been updated
              // notify the subscriber.
              const newFocusIndex = viewportStatus.current.indexOf(true);
              if (focusedStepIndex.current !== newFocusIndex && newFocusIndex !== -1) {
                focusedStepIndex.current = newFocusIndex;
                onFocusedIndexChanged(newFocusIndex);
              }
            }}
          />
        ))}
      </ul>
    </StepsListWrapper>
  );
};

export default StepsList;
