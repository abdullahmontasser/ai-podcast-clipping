import { type CSSProperties } from "react";

/** Overlap chapter layers so scrolling reverses the exact same transition. */
export function storyLayerStyle(
  index: number,
  progress: number,
  reducedMotion: boolean,
): CSSProperties {
  const chapter = progress < 35 ? 0 : progress < 68 ? 1 : 2;
  const enter =
    index === 0
      ? 1
      : Math.min(1, Math.max(0, (progress - (index === 1 ? 31 : 64)) / 8));
  const leave =
    index === 2
      ? 1
      : 1 - Math.min(1, Math.max(0, (progress - (index === 0 ? 31 : 64)) / 8));
  const opacity = reducedMotion
    ? Number(index === chapter)
    : Math.min(enter, leave);
  return {
    opacity,
    visibility: opacity === 0 ? "hidden" : "visible",
    transform: reducedMotion
      ? undefined
      : `translateY(${(1 - enter) * 20 - (1 - leave) * 20}px) scale(${0.98 + opacity * 0.02})`,
    pointerEvents: index === chapter ? "auto" : "none",
  };
}
