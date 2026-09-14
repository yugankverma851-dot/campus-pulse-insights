import { useEffect, useRef, useState } from "react";

import { useFinePointer, useReducedMotion } from "@/hooks/use-motion-preferences";

/**
 * Desktop-only cursor: a small precise dot plus a trailing ring that expands
 * over interactive elements. Hidden entirely on touch devices.
 */
export function CustomCursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"default" | "interactive" | "scene">("default");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!fine) return;
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { ...target };
    let frame = 0;

    const onMove = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      setVisible(true);
      const el = event.target as HTMLElement | null;
      if (el?.closest("[data-cursor='scene']")) setMode("scene");
      else if (el?.closest("a, button, [role='button'], input, textarea, [data-cursor]"))
        setMode("interactive");
      else setMode("default");
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      const ease = reduced ? 1 : 0.18;
      ring.x += (target.x - ring.x) * ease;
      ring.y += (target.y - ring.y) * ease;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);
    document.body.style.cursor = "none";

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.body.style.cursor = "";
    };
  }, [fine, reduced]);

  if (!fine) return null;

  const ringSize = mode === "interactive" ? 46 : mode === "scene" ? 58 : 28;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100]">
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-[5px] w-[5px] rounded-full bg-accent"
        style={{ opacity: visible ? 1 : 0, transition: "opacity 200ms" }}
      />
      <div
        ref={ringRef}
        className="fixed left-0 top-0 rounded-full border"
        style={{
          width: ringSize,
          height: ringSize,
          borderColor:
            mode === "default"
              ? "color-mix(in oklch, var(--color-accent) 45%, transparent)"
              : "var(--color-accent)",
          opacity: visible ? 1 : 0,
          transition: "width 320ms cubic-bezier(0.16,1,0.3,1), height 320ms, opacity 200ms",
        }}
      />
    </div>
  );
}
