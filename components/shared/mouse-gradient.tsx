"use client";

import { useEffect, useRef } from "react";

/** A soft neon glow that follows the cursor across the whole page. */
export function MouseGradient() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    // Set the variables on the glow layer itself (not <body>), so a mouse move
    // restyles one element instead of the whole page, and at most once a frame.
    let raf = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      raf = 0;
      ref.current?.style.setProperty("--mx", `${x}px`);
      ref.current?.style.setProperty("--my", `${y}px`);
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 bg-radial-glow"
    />
  );
}
