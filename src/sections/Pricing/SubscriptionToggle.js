/* eslint-disable indent */
import React from "react";


export const SubscriptionToggle = ({ isYearly = false, setIsYearly }) => {
  return (
    <div className="toggle-container">
      <div className="toggle">
        <button
          type="button"
          className={`toggle-option ${!isYearly ? "active" : ""}`}
          aria-pressed={!isYearly}
          onClick={() => setIsYearly(false)}
        >
          Monthly
        </button>
        <button
          type="button"
          className={`toggle-option ${isYearly ? "active" : ""}`}
          aria-pressed={isYearly}
          onClick={() => setIsYearly(true)}
        >
          Yearly
        </button>
      </div>
    </div>
  );
};
export default SubscriptionToggle;
