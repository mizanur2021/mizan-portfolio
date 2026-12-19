"use client";

import { useEffect, useRef, useState } from "react";

const INTERACTIVE =
  "a, button, [role='button'], summary, label, select, [data-cursor]";
const TEXT =
  "input:not([type='checkbox']):not([type='radio']):not([type='range']):not([type='button']):not([type='submit']), textarea, [contenteditable='true']";

const SIZE = 34; // reticle size at rest
const CORNER = 10; // bracket arm length
const PAD = 7; // gap around a locked element

type Rect = { x: number; y: number; w: number; h: number };

/**
 * "Growth target" cursor — an ad-targeting reticle for a digital marketer.
 * - The centre dot moves straight from the pointer event, so it never lags.
 * - Four corner brackets chase it and, over a button or link, lock onto the
 *   element's edges with a small growth arrow chip.
 * - A click fires a burst of little growth arrows.
 * - The animation loop sleeps whenever nothing is moving.
 */
export function CustomCursor() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const tl = useRef<HTMLDivElement>(null);
  const tr = useRef<HTMLDivElement>(null);
  const bl = useRef<HTMLDivElement>(null);
  const br = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const el = root.current;
    const d = dot.current;
    const corners = [tl.current, tr.current, bl.current, br.current];
    const c = chip.current;
    if (!el || !d || !c || corners.some((x) => !x)) return;
    const [cTL, cTR, cBL, cBR] = corners as HTMLDivElement[];

    let mx = -200, my = -200;
    const cur: Rect = { x: -200, y: -200, w: SIZE, h: SIZE };
    let locked: Element | null = null;
    let hovering = false;
    let pressed = false;
    let shown = false;
    let raf = 0;

    const target = (): Rect => {
      if (locked && locked.isConnected) {
        const r = locked.getBoundingClientRect();
        return { x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 };
      }
      const s = pressed ? SIZE * 0.7 : hovering ? SIZE * 1.5 : SIZE;
      return { x: mx - s / 2, y: my - s / 2, w: s, h: s };
    };

    const place = (n: HTMLDivElement, x: number, y: number) => {
      n.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const tick = () => {
      const t = target();
      const k = locked ? 0.3 : 0.45;
      const dx = t.x - cur.x, dy = t.y - cur.y, dw = t.w - cur.w, dh = t.h - cur.h;
      cur.x += dx * k;
      cur.y += dy * k;
      cur.w += dw * k;
      cur.h += dh * k;
      const right = cur.x + cur.w - CORNER;
      const bottom = cur.y + cur.h - CORNER;
      place(cTL, cur.x, cur.y);
      place(cTR, right, cur.y);
      place(cBL, cur.x, bottom);
      place(cBR, right, bottom);
      place(c, cur.x + cur.w - 6, cur.y - 22);

      const settled =
        Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1 && Math.abs(dw) < 0.1 && Math.abs(dh) < 0.1;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      place(d, mx, my);
      if (!shown) {
        shown = true;
        cur.x = mx - SIZE / 2;
        cur.y = my - SIZE / 2;
        el.dataset.visible = "true";
      }
      wake();
    };

    const onOver = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t || !t.closest) return;
      locked = null;
      hovering = false;
      if (t.closest(TEXT)) {
        el.dataset.state = "text";
      } else {
        const hit = t.closest(INTERACTIVE);
        if (hit) {
          hovering = true;
          const r = hit.getBoundingClientRect();
          // Lock onto buttons/links of a sensible size; big cards just get a wider reticle.
          if (r.width <= 440 && r.height <= 180) {
            locked = hit;
            el.dataset.state = "lock";
          } else el.dataset.state = "hover";
        } else delete el.dataset.state;
      }
      wake();
    };

    const burst = (x: number, y: number) => {
      for (let i = 0; i < 7; i++) {
        const p = document.createElement("span");
        p.className = "gt-particle";
        p.textContent = i % 3 === 0 ? "+" : "▲";
        p.style.left = `${x}px`;
        p.style.top = `${y}px`;
        el.appendChild(p);
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const dist = 34 + Math.random() * 34;
        const anim = p.animate(
          [
            { transform: "translate(-50%,-50%) scale(0.4)", opacity: 1 },
            {
              transform: `translate(calc(-50% + ${Math.cos(a) * dist}px), calc(-50% + ${Math.sin(a) * dist}px)) scale(1)`,
              opacity: 0,
            },
          ],
          { duration: 520 + Math.random() * 220, easing: "cubic-bezier(.15,.8,.3,1)" },
        );
        anim.onfinish = () => p.remove();
      }
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pressed = true;
      el.dataset.pressed = "true";
      burst(e.clientX, e.clientY);
      wake();
    };
    const onUp = () => {
      pressed = false;
      delete el.dataset.pressed;
      wake();
    };

    const hide = () => {
      shown = false;
      delete el.dataset.visible;
    };
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) hide();
    };
    const onScroll = () => {
      if (locked) wake();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("blur", hide);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("blur", hide);
    };
  }, [enabled]);

  if (!enabled) return null;

  const off = { transform: "translate3d(-200px,-200px,0)" };
  return (
    <div
      ref={root}
      aria-hidden
      className="growth-cursor pointer-events-none fixed inset-0 z-[9999] opacity-0 transition-opacity duration-200 data-[visible=true]:opacity-100"
    >
      <div ref={tl} className="gt-corner gt-tl" style={off} />
      <div ref={tr} className="gt-corner gt-tr" style={off} />
      <div ref={bl} className="gt-corner gt-bl" style={off} />
      <div ref={br} className="gt-corner gt-br" style={off} />
      <div ref={chip} className="gt-chip-wrap" style={off}>
        <span className="gt-chip">↗</span>
      </div>
      <div ref={dot} className="gt-dot-wrap" style={off}>
        <span className="gt-dot" />
      </div>
    </div>
  );
}
