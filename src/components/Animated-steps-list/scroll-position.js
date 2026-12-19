import { useEffect, useRef, useState } from "react";

const useScrollPosition = (onScrollFrame) => {
  const [scrollPosition, setScrollPosition] = useState(0);
  const scrollCallback = useRef(onScrollFrame);

  useEffect(() => {
    scrollCallback.current = onScrollFrame;
  }, [onScrollFrame]);

  useEffect(() => {
    // Local, not state: this throttle flag must not trigger re-renders or
    // re-run the effect (which would re-attach the listener every frame).
    let frame;
    const handleScroll = () => {
      if (frame === undefined) {
        frame = window.requestAnimationFrame(() => {
          frame = undefined;
          setScrollPosition(window.scrollY);
          scrollCallback.current();
        });
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return scrollPosition;
};

export default useScrollPosition;
