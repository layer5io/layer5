import React, { useEffect, useState } from "react";
import styled from "styled-components";
import CaseStudyBanner, { CASE_STUDY_PRESETS } from "./index";

const CASE_STUDY_KEYS = Object.keys(CASE_STUDY_PRESETS);
const CaseStudiesCount = CASE_STUDY_KEYS.length;
const STORAGE_KEY = "caseStudy";

const BannerPlaceholder = styled.div`
  min-height: 10rem;
  margin: 5% 0%;

  @media screen and (max-width: 600px) {
    min-height: 14rem;
    margin: 1.5rem 0;
  }
`;

const RotationalCaseStudyBanner = () => {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    let val = 1;
    try {
      const stored = Number(sessionStorage.getItem(STORAGE_KEY));
      val = Number.isInteger(stored) && stored >= 1 && stored <= CaseStudiesCount ? stored : 1;
      sessionStorage.setItem(STORAGE_KEY, (val % CaseStudiesCount) + 1);
    } catch (error) {
      console.error("sessionStorage error:", error);
    }
    setCurrent(val);
  }, []);

  if (current === null) {
    return <BannerPlaceholder aria-hidden="true" />;
  }

  return <CaseStudyBanner caseStudy={CASE_STUDY_KEYS[current - 1]} />;
};

export default RotationalCaseStudyBanner;
