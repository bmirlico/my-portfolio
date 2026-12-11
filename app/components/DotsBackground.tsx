import { useEffect, useRef } from "react";

const GAP = 26;
const RADIUS = 160;
const EASE = 0.12;

/** Dot grid behind the page: stronger at the top, dots near the cursor glow amber. */
export function DotsBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0;
    let h = 0;
    let mouseX = -999;
    let mouseY = -999;
    let x = -999;
    let y = -999;
    let raf = 0;
    let idleFrames = 0;

    const fade = (py: number) => Math.max(0, 1 - py / (h * 1.1)) * 0.75 + 0.25;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const offsetX = (w % GAP) / 2;
      for (let py = GAP / 2; py < h; py += GAP) {
        for (let px = offsetX; px < w; px += GAP) {
          const glow = Math.max(0, 1 - Math.hypot(px - x, py - y) / RADIUS);
          const alpha = 0.3 * fade(py) + glow * 0.7;
          ctx.fillStyle =
            glow > 0.02
              ? `rgba(255,${178 + 77 * (1 - glow)},${36 + 219 * (1 - glow)},${alpha})`
              : `rgba(237,237,239,${alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, 1.1 + glow * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    // Animate only while the glow is moving, then sleep until the pointer moves again.
    const frame = () => {
      const dx = mouseX - x;
      const dy = mouseY - y;
      x += dx * EASE;
      y += dy * EASE;
      draw();
      idleFrames = Math.abs(dx) + Math.abs(dy) < 0.5 ? idleFrames + 1 : 0;
      raf = idleFrames > 2 ? 0 : requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf && !reduceMotion) raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      wake();
    };
    const onLeave = () => {
      mouseX = mouseY = -999;
      wake();
    };

    resize();
    window.addEventListener("resize", resize);
    if (finePointer && !reduceMotion) {
      window.addEventListener("pointermove", onMove);
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className="bg-dots" aria-hidden="true" />;
}
