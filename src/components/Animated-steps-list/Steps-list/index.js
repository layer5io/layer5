import React, { useRef } from "react";
import { StepsListWrapper } from "./StepsList.style";
import Step from "./Step";

const StepsList = ({ steps, className, onFocusedIndexChanged }) => {
  const viewportStatus = useRef(new Array(steps.length).fill(false));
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

              const newFocusIndex = viewportStatus.current.indexOf(true);
              if (newFocusIndex !== -1) {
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
