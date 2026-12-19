"use client";

import { useEffect, useRef, useState } from "react";

const INTERACTIVE =
  "a, button, [role='button'], summary, label, select, [data-cursor]";
const TEXT = "input:not([type='checkbox']):not([type='radio']):not([type='range']):not([type='button']):not([type='submit']), textarea, [contenteditable='true']";

const RING_MASK =
  "radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px))";

/**
 * "Neon orbit" cursor.
 * - The dot is moved straight from the pointer event (no easing), so it never lags.
 * - The ring catches up in a few frames, stretches in the direction of travel,
 *   spins a neon gradient and swells over anything clickable.
 * - The animation loop sleeps when the ring is at rest.
 */
export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const stretch = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const d = dot.current;
    const r = ring.current;
    const s = stretch.current;
    const el = root.current;
    if (!d || !r || !s || !el) return;

    let mx = -100, my = -100; // pointer
    let rx = -100, ry = -100; // ring
    let raf = 0;
    let shown = false;

    const tick = () => {
      const dx = mx - rx;
      const dy = my - ry;
      rx += dx * 0.42;
      ry += dy * 0.42;
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;

      // Squash & stretch along the direction of travel.
      const speed = Math.min(Math.hypot(dx, dy), 120);
      const k = speed / 120;
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      s.style.transform = `rotate(${angle}deg) scale(${1 + k * 0.45}, ${1 - k * 0.3})`;

      if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
        rx = mx;
        ry = my;
        r.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        s.style.transform = "none";
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      d.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      if (!shown) {
        shown = true;
        rx = mx;
        ry = my;
        el.dataset.visible = "true";
      }
      wake();
    };

    const onOver = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t || !t.closest) return;
      if (t.closest(TEXT)) el.dataset.state = "text";
      else if (t.closest(INTERACTIVE)) el.dataset.state = "hover";
      else delete el.dataset.state;
    };

    const onDown = () => (el.dataset.pressed = "true");
    const onUp = () => delete el.dataset.pressed;

    // Hide when the pointer leaves the window or enters an iframe.
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) {
        shown = false;
        delete el.dataset.visible;
      }
    };
    const onBlur = () => {
      shown = false;
      delete el.dataset.visible;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("blur", onBlur);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={root}
      aria-hidden
      className="neon-cursor pointer-events-none fixed inset-0 z-[9999] opacity-0 transition-opacity duration-200 data-[visible=true]:opacity-100"
    >
      {/* Ring: positioned by JS, stretched by JS, styled by state */}
      <div
        ref={ring}
        className="absolute left-0 top-0 will-change-transform"
        style={{ transform: "translate3d(-100px,-100px,0)" }}
      >
        <div ref={stretch} className="will-change-transform">
          <div className="nc-ring relative -ml-[18px] -mt-[18px] h-9 w-9">
            <div
              className="nc-spin absolute inset-0 rounded-full"
              style={{
                background:
                  "conic-gradient(from 0deg, #00FF88, rgba(0,255,136,0.05) 35%, #7CFFC4 55%, rgba(0,255,136,0.05) 85%, #00FF88)",
                WebkitMask: RING_MASK,
                mask: RING_MASK,
              }}
            />
            <div className="nc-fill absolute inset-0 rounded-full" />
          </div>
        </div>
      </div>

      {/* Dot: moved straight from the pointer event */}
      <div
        ref={dot}
        className="absolute left-0 top-0 will-change-transform"
        style={{ transform: "translate3d(-100px,-100px,0)" }}
      >
        <div className="nc-dot -ml-[4px] -mt-[4px] h-2 w-2 rounded-full bg-primary" />
      </div>
    </div>
  );
}
