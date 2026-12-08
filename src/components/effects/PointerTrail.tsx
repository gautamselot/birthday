"use client";
import { useEffect } from "react";
import { gsap, reduced } from "@/lib/gsap";

const GLYPHS = ["♥", "✦", "✧", "♡", "✨"];
const COLORS = ["#f2a7b8", "#ffd9e0", "#e9c08a", "#fff4ec"];

/** Little hearts and sparkles that follow the finger or cursor everywhere on the page. */
export default function PointerTrail() {
  useEffect(() => {
    if (reduced()) return;
    const layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:65;overflow:hidden";
    document.body.appendChild(layer);
    let last = 0;
    let live = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - last < 45 || live > 28) return;
      last = now;
      live++;
      const s = document.createElement("span");
      s.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      s.style.cssText = `position:absolute;left:0;top:0;font-size:${10 + Math.random() * 10}px;color:${COLORS[(Math.random() * COLORS.length) | 0]}`;
      layer.appendChild(s);
      gsap.fromTo(
        s,
        { x: e.clientX - 6, y: e.clientY - 8, scale: 0.4, opacity: 1, rotation: gsap.utils.random(-40, 40) },
        {
          y: `+=${gsap.utils.random(-50, -20)}`,
          x: `+=${gsap.utils.random(-25, 25)}`,
          scale: 1.2,
          opacity: 0,
          duration: gsap.utils.random(0.7, 1.2),
          ease: "power1.out",
          onComplete: () => {
            s.remove();
            live--;
          },
        },
      );
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      layer.remove();
    };
  }, []);
  return null;
}
