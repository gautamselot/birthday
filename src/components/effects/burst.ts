"use client";
import { gsap, reduced } from "@/lib/gsap";

/** Physics burst of little glyphs from a screen point (hearts by default). */
export function burst(x: number, y: number, { count = 14, glyphs = ["♥", "♡", "✦"], colors = ["#ec8aa5", "#ff6f91", "#e9b45a", "#b39ddb"] } = {}) {
  if (reduced()) return;
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.textContent = glyphs[i % glyphs.length];
    s.setAttribute("aria-hidden", "true");
    s.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:80;font-size:${12 + Math.random() * 16}px;color:${colors[i % colors.length]}`;
    document.body.appendChild(s);
    gsap.set(s, { x, y, xPercent: -50, yPercent: -50 });
    gsap.to(s, {
      duration: gsap.utils.random(0.9, 1.5),
      physics2D: { velocity: gsap.utils.random(180, 420), angle: gsap.utils.random(200, 340), gravity: 600 },
      rotation: gsap.utils.random(-180, 180),
      opacity: 0,
      ease: "none",
      onComplete: () => s.remove(),
    });
  }
}
