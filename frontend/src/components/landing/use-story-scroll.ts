"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const PIN_TOP = 80;
const STORY_STAGE_COUNT = 3;

export function useStoryScroll() {
  const trackRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [layout, setLayout] = useState({
    pinned: false,
    height: 0,
    distance: 0,
  });
  const frameRef = useRef(0);
  const pendingProgressRef = useRef(0);

  const scrollBounds = useCallback(() => {
    const track = trackRef.current;
    if (!track) return null;
    const top = track.getBoundingClientRect().top + window.scrollY;
    return {
      start: top - (layout.pinned ? PIN_TOP : window.innerHeight * 0.35),
      distance: layout.pinned
        ? layout.distance
        : Math.max(layout.height, layout.distance),
    };
  }, [layout]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function measure() {
      const height = panelRef.current?.getBoundingClientRect().height ?? 0;
      const pinned =
        !preference.matches &&
        height <= window.innerHeight - PIN_TOP - 16 &&
        (window.innerWidth >= 1024 || window.innerHeight >= 650);
      setReducedMotion(preference.matches);
      setLayout((previous) => {
        const next = {
          pinned,
          height,
          distance: Math.round(window.innerHeight * STORY_STAGE_COUNT),
        };
        return Object.keys(next).every(
          (key) =>
            previous[key as keyof typeof next] ===
            next[key as keyof typeof next],
        )
          ? previous
          : next;
      });
    }
    measure();
    const observer = new ResizeObserver(measure);
    if (panelRef.current) observer.observe(panelRef.current);
    preference.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || !layout.pinned) return;

    function onScroll() {
      const bounds = scrollBounds();
      if (!bounds?.distance) return;
      const nextProgress = Math.min(
        100,
        Math.max(0, ((window.scrollY - bounds.start) / bounds.distance) * 100),
      );
      pendingProgressRef.current = nextProgress;
      if (frameRef.current) return;
      frameRef.current = window.requestAnimationFrame(() => {
        setProgress(Math.round(pendingProgressRef.current * 10) / 10);
        frameRef.current = 0;
      });
    }
    function onResize() {
      onScroll();
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
    };
  }, [reducedMotion, layout.pinned, scrollBounds]);

  function seek(value: number) {
    const bounded = Math.min(100, Math.max(0, value));
    if (reducedMotion || !layout.pinned) {
      setProgress(bounded);
      return;
    }
    const bounds = scrollBounds();
    if (bounds)
      window.scrollTo({
        top: bounds.start + (bounds.distance * bounded) / 100,
        behavior: "instant",
      });
  }

  return {
    trackRef,
    panelRef,
    progress,
    reducedMotion,
    pinned: layout.pinned,
    panelHeight: layout.height,
    distance: layout.distance,
    trackHeight: layout.pinned ? layout.height + layout.distance : undefined,
    seek,
  };
}
