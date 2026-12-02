"use client";

import { useEffect } from "react";

const SCROLLBAR_CLASS = "hide-page-scrollbar";

export function HidePageScrollbar() {
  useEffect(() => {
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousOverscrollBehavior = root.style.overscrollBehavior;

    root.classList.add(SCROLLBAR_CLASS);
    root.style.overflow = "hidden";
    root.style.overscrollBehavior = "none";
    window.scrollTo(0, 0);

    return () => {
      root.classList.remove(SCROLLBAR_CLASS);
      root.style.overflow = previousOverflow;
      root.style.overscrollBehavior = previousOverscrollBehavior;
    };
  }, []);

  return null;
}
