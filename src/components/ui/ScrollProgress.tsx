"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** Thin glowing bar at the top that fills as you scroll. */
export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.fromTo(
      bar.current,
      { scaleX: 0 },
      { scaleX: 1, ease: "none", scrollTrigger: { trigger: document.documentElement, start: 0, end: "max", scrub: 0.3 } },
    );
  });
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[3px]">
      <div ref={bar} className="h-full origin-left bg-gradient-to-r from-rose via-gold to-rose shadow-[0_0_12px_#f2a7b8]" />
    </div>
  );
}
