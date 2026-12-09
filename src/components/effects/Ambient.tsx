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
      // Drifting the five screen-sized washes costs phones a lot of GPU memory (iOS kills the tab); keep them still there.
      mm.add(MQ.desktop, () => {
        gsap.utils.toArray<HTMLElement>(".amb-blob").forEach((b, k) =>
          gsap.to(b, { xPercent: k % 2 ? -18 : 20, yPercent: k % 2 ? 14 : -16, scale: 1.2, duration: 11 + k * 3, yoyo: true, repeat: -1, ease: "sine.inOut" }),
        );
      });
      mm.add(MQ.motion, () => {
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
      {/* Mesh of pink washes over off-white: rose, blush, peach and a hint of lilac, with cream pockets between. */}
      <div className="absolute inset-0 bg-[linear-gradient(160deg,#fde4ec_0%,#fff8f4_38%,#fbdbe5_70%,#fff4ef_100%)]" />
      <div className="amb-blob absolute -top-[20%] -left-[25%] size-[75vmax] rounded-full bg-[radial-gradient(circle,rgba(244,150,180,0.55),rgba(244,150,180,0.18)_40%,transparent_66%)]" />
      <div className="amb-blob absolute top-[10%] -right-[30%] size-[70vmax] rounded-full bg-[radial-gradient(circle,rgba(255,252,248,0.95),rgba(255,252,248,0.4)_40%,transparent_66%)]" />
      <div className="amb-blob absolute top-[40%] -left-[20%] size-[60vmax] rounded-full bg-[radial-gradient(circle,rgba(255,200,180,0.45),transparent_64%)]" />
      <div className="amb-blob absolute -right-[20%] -bottom-[25%] size-[70vmax] rounded-full bg-[radial-gradient(circle,rgba(236,130,165,0.5),rgba(236,130,165,0.15)_42%,transparent_66%)]" />
      <div className="amb-blob absolute -bottom-[30%] left-[10%] size-[55vmax] rounded-full bg-[radial-gradient(circle,rgba(214,176,240,0.35),transparent_64%)]" />
      {SPARKS.map((p, i) => (
        <span key={i} className="amb-spark absolute text-[#f4a6be] [text-shadow:0_0_6px_#fff,0_0_14px_#f7b8cb]" style={{ left: `${p.x}%`, top: `${p.y}%`, fontSize: p.s, opacity: 0.3 }}>
          {p.g}
        </span>
      ))}
      {FLOATS.map((p, i) => (
        <span key={i} className="amb-float absolute top-0 text-rose/70" style={{ left: `${p.x}%`, fontSize: p.s, opacity: 0 }}>
          {p.g}
        </span>
      ))}
    </div>
  );
}
