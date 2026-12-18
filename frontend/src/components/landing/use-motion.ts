"use client";

import { useEffect, useRef, useState } from "react";

/** Pointer motion never moves the hit target. Only its decorative children move. */
export function usePointerSpring<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const preference = window.matchMedia(
      "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
    );
    let bounds: DOMRect | null = null;
    let frame = 0;
    let previous = 0;
    let x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      tx = 0,
      ty = 0;
    const paint = () => {
      element.style.setProperty("--motion-x", x.toFixed(4));
      element.style.setProperty("--motion-y", y.toFixed(4));
    };
    const tick = (time: number) => {
      const dt = Math.min((time - previous) / 1000 || 1 / 60, 1 / 30);
      previous = time;
      vx += ((tx - x) * 210 - vx * 27) * dt;
      vy += ((ty - y) * 210 - vy * 27) * dt;
      x += vx * dt;
      y += vy * dt;
      const settled =
        Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) <
        0.003;
      if (settled) {
        x = tx;
        y = ty;
        vx = vy = 0;
      }
      paint();
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const start = () => {
      if (!frame) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const move = (event: PointerEvent) => {
      if (!preference.matches || event.pointerType === "touch") return;
      bounds ??= element.getBoundingClientRect();
      tx = Math.max(
        -1,
        Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2),
      );
      ty = Math.max(
        -1,
        Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2),
      );
      start();
    };
    const leave = () => {
      bounds = null;
      tx = ty = 0;
      if (preference.matches) start();
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      bounds = null;
      x = y = vx = vy = tx = ty = 0;
      paint();
    };
    const visibility = () => {
      if (document.hidden) reset();
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) reset();
    });
    observer.observe(element);
    element.addEventListener("pointermove", move, { passive: true });
    element.addEventListener("pointerleave", leave);
    element.addEventListener("pointercancel", reset);
    preference.addEventListener("change", reset);
    window.addEventListener("scroll", reset, { passive: true });
    window.addEventListener("resize", reset);
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      reset();
      observer.disconnect();
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("pointercancel", reset);
      preference.removeEventListener("change", reset);
      window.removeEventListener("scroll", reset);
      window.removeEventListener("resize", reset);
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return ref;
}

/** Finite, interruptible control feedback. Never applied to scroll progress. */
export function useControlSpring(target: number) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  const velocity = useRef(0);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = performance.now();
    const settle = () => {
      cancelAnimationFrame(frame);
      current.current = target;
      velocity.current = 0;
      setValue(target);
    };
    const tick = (time: number) => {
      const dt = Math.min((time - previous) / 1000, 1 / 30);
      previous = time;
      velocity.current +=
        ((target - current.current) * 280 - velocity.current * 32) * dt;
      current.current += velocity.current * dt;
      if (
        Math.abs(target - current.current) + Math.abs(velocity.current) <
        0.002
      ) {
        settle();
        return;
      }
      setValue(current.current);
      frame = requestAnimationFrame(tick);
    };
    const visibility = () => {
      if (document.hidden) settle();
    };
    if (preference.matches || document.hidden || current.current === target)
      settle();
    else frame = requestAnimationFrame(tick);
    preference.addEventListener("change", settle);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", settle);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [target]);
  return Math.min(1, Math.max(0, value));
}
