import React, { useEffect, useState } from "react";
import Banner1 from "../Banner-1";
import Banner2 from "../Banner-2";
import Banner3 from "../Banner-3";
import Banner4 from "../Banner-4";

const BannersCount = 4;

const banners = { 1: Banner4, 2: Banner1, 3: Banner2, 4: Banner3 };

const RotationalBanner = () => {
  const [current, setCurrent] = useState(1);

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


  const Current = banners[current];
  return <Current className={`banner${current}`} />;
};

export default RotationalBanner;