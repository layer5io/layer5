import React, { useEffect, useState } from "react";
import loadable from "@loadable/component";

const Banner1 = loadable(() => import("../Banner-1"));
const Banner2 = loadable(() => import("../Banner-2"));
const Banner3 = loadable(() => import("../Banner-3"));
const Banner4 = loadable(() => import("../Banner-4"));

const BannersCount = 4;

const banners = { 1: Banner4, 2: Banner1, 3: Banner2, 4: Banner3 };

const RotationalBanner = () => {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    let val = 1;
    try {
      const stored = Number(sessionStorage.getItem("banner"));
      val = stored >= 1 && stored <= BannersCount ? stored : 1;   
      sessionStorage.setItem("banner", (val % BannersCount) + 1);
    } catch (error) {
      console.error("sessionStorage error:", error);
    }
    for (let i = 1; i <= BannersCount; i++) {
      document.body.classList.remove(`banner${i}`);
    }
    document.body.classList.add(`banner${val}`);
    setCurrent(val);
  }, []);

  if (current === null) {
    return <div style={{ minHeight: "100vh" }} aria-hidden="true" />;
  }

  const Current = banners[current];
  return <Current className={`banner${current}`} />;
};

export default RotationalBanner;