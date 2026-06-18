import { useLayoutEffect, useState } from "react";

/**
 * Tracks the content width of a DOM element via ResizeObserver.
 * Returns a floored integer pixel value (minimum 0).
 */
export const useElementWidth = (
  ref: React.RefObject<HTMLElement | null>
): number => {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    if (!ref.current) return;

    const ro = new ResizeObserver(([entry]) => {
      setWidth(Math.max(0, Math.floor(entry.contentRect.width)));
    });
    ro.observe(ref.current);

    return () => ro.disconnect();
  }, []);

  return width;
};
