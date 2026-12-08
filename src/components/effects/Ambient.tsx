"use client";
import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

// Deterministic positions so server and client markup match.
const SPARKS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 41.3 + 5) % 100, y: (i * 67.7 + 11) % 100, s: 12 + (i % 4) * 5, g: i % 3 ? "✦" : "✧" }));
const FLOATS = Array.from({ length: 9 }, (_, i) => ({ x: (i * 23.1 + 6) % 96, s: 12 + (i % 3) * 6, g: ["♥", "✿", "♡"][i % 3] }));

/** Fixed pastel backdrop behind every section: drifting colour washes, twinkles and rising hearts. */
export default function Ambient() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>(".amb-blob").forEach((b, k) =>
          gsap.to(b, { xPercent: k % 2 ? -18 : 20, yPercent: k % 2 ? 14 : -16, scale: 1.2, duration: 11 + k * 3, yoyo: true, repeat: -1, ease: "sine.inOut" }),
        );
        gsap.utils.toArray<HTMLElement>(".amb-spark").forEach((s) =>
          gsap.fromTo(s, { opacity: 0.1, scale: 0.5 }, { opacity: 0.9, scale: 1.2, rotation: 90, duration: gsap.utils.random(1.2, 2.8), delay: gsap.utils.random(0, 3), repeat: -1, yoyo: true, ease: "sine.inOut" }),
        );
        gsap.utils.toArray<HTMLElement>(".amb-float").forEach((f) =>
          gsap.fromTo(
            f,
            { y: "105svh", opacity: 0 },
            { y: "-10svh", x: () => gsap.utils.random(-60, 60), rotation: () => gsap.utils.random(-90, 90), opacity: 0.7, duration: () => gsap.utils.random(14, 22), delay: gsap.utils.random(0, 12), repeat: -1, repeatRefresh: true, ease: "none" },
          ),
        );
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="amb-blob absolute -top-[15%] -left-[20%] size-[70vmax] rounded-full bg-[radial-gradient(circle,rgba(240,140,172,0.45),transparent_62%)]" />
      <div className="amb-blob absolute top-[35%] -right-[25%] size-[65vmax] rounded-full bg-[radial-gradient(circle,rgba(250,180,160,0.4),transparent_62%)]" />
      <div className="amb-blob absolute -bottom-[25%] left-[5%] size-[60vmax] rounded-full bg-[radial-gradient(circle,rgba(200,160,230,0.38),transparent_62%)]" />
      {SPARKS.map((p, i) => (
        <span key={i} className="amb-spark absolute text-white [text-shadow:0_0_8px_#fff,0_0_14px_#f0a8c0]" style={{ left: `${p.x}%`, top: `${p.y}%`, fontSize: p.s, opacity: 0.3 }}>
          {p.g}
        </span>
      ))}
      {FLOATS.map((p, i) => (
        <span key={i} className="amb-float absolute top-0 text-white/80" style={{ left: `${p.x}%`, fontSize: p.s, opacity: 0 }}>
          {p.g}
        </span>
      ))}
    </div>
  );
}
