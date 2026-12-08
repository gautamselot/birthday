"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { gsap, useGSAP, MQ, reduced } from "@/lib/gsap";
import { NICK, REASONS } from "@/lib/constants";
import { burst } from "@/components/effects/burst";
import { fireConfetti } from "@/components/effects/confetti";

const COLORS = ["#f2a7b8", "#e9c08a", "#c39bd3", "#ff6f91", "#ffd9e0", "#f7b267", "#9ad1d4", "#e07a9b"];

/** Balloons float up; pop each one to reveal a reason I love you. */
export default function Balloons() {
  const root = useRef<HTMLElement>(null);
  const [popped, setPopped] = useState<number[]>([]);

  const { contextSafe } = useGSAP(
    () => {
      const sky = root.current!.querySelector<HTMLElement>(".bl-sky")!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".bl-head > *", { y: 40, opacity: 0, stagger: 0.12, scrollTrigger: { trigger: ".bl-head", start: "top 85%" } });
        gsap.utils.toArray<HTMLElement>(".bl-balloon").forEach((b, k) => {
          gsap.fromTo(
            b,
            { x: () => gsap.utils.random(0.04, 0.8) * sky.offsetWidth, y: () => sky.offsetHeight + 40 },
            { y: -220, duration: () => gsap.utils.random(8, 12), delay: k * 1.1, repeat: -1, repeatRefresh: true, ease: "none" },
          );
          gsap.to(b.firstElementChild, { rotation: gsap.utils.random(-10, 10), xPercent: gsap.utils.random(-20, 20), duration: gsap.utils.random(1.6, 2.6), yoyo: true, repeat: -1, ease: "sine.inOut" });
        });
      });
      mm.add(MQ.reduce, () => {
        gsap.utils.toArray<HTMLElement>(".bl-balloon").forEach((b, k) => gsap.set(b, { x: ((k % 4) / 4) * sky.offsetWidth + 10, y: 40 + Math.floor(k / 4) * 190 }));
      });
    },
    { scope: root },
  );

   
  const pop = contextSafe((k: number, el: HTMLElement) => {
    if (popped.includes(k)) return;
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 3, { count: 16, glyphs: ["✦", "♥", "•"], colors: [COLORS[k], "#fff4ec", "#e9c08a"] });
    gsap.killTweensOf(el);
    gsap.to(el, { scale: 1.5, opacity: 0, duration: reduced() ? 0 : 0.18, ease: "power2.out" });
    const next = [...popped, k];
    setPopped(next);
    if (next.length === REASONS.length) setTimeout(() => fireConfetti({ x: 0.5, y: 0.4 }, 240), 300);
  });

  return (
    <section id="balloons" ref={root} className="relative px-4 py-24">
      <div className="bl-head text-center">
        <p className="text-sm tracking-[0.35em] text-gold uppercase">Pop them all</p>
        <h2 className="mt-3 font-serif text-4xl text-cream italic md:text-6xl">Reasons I love you</h2>
        <p className="mt-4 text-blush/80 tabular-nums">
          {popped.length} / {REASONS.length} popped
        </p>
      </div>

      <div className="mx-auto mt-8 grid max-w-6xl gap-8 md:grid-cols-[1.2fr_1fr] md:items-start">
        <div className="bl-sky relative h-[62svh] overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-b from-[#2b1440] via-plum to-wine/60 md:h-[70svh]">
          {REASONS.map((_, k) => (
            <button
              key={k}
              type="button"
              aria-label={`Pop balloon ${k + 1}`}
              onPointerDown={(e) => pop(k, e.currentTarget)}
              disabled={popped.includes(k)}
              className="bl-balloon absolute top-0 left-0 w-20 md:w-24"
            >
              <span className="block">
                <span
                  className="relative block aspect-[4/5] w-full rounded-[50%_50%_48%_48%/58%_58%_42%_42%] shadow-[inset_-8px_-10px_0_rgba(0,0,0,0.12)]"
                  style={{ background: `radial-gradient(circle at 32% 28%, #ffffffaa 0 8%, ${COLORS[k]} 30%)` }}
                />
                <svg aria-hidden viewBox="0 0 20 80" className="mx-auto h-20 w-5">
                  <path d="M10 0 L7 4 L13 4 Z" fill={COLORS[k]} />
                  <path d="M10 4 C4 20 16 36 10 52 S6 70 10 80" stroke="#fff4ec66" strokeWidth="1" fill="none" />
                </svg>
              </span>
            </button>
          ))}
          {popped.length === REASONS.length && (
            <p className="absolute inset-0 grid place-items-center p-6 text-center font-script text-5xl text-cream">All of them, {NICK}. And a million more.</p>
          )}
        </div>

        <ol className="flex flex-col gap-3" aria-live="polite">
          <AnimatePresence initial={false}>
            {popped.map((k, i) => (
              <motion.li
                key={k}
                initial={{ opacity: 0, y: 30, scale: 0.9, rotate: -3 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: i % 2 ? 1 : -1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-3 text-left text-wine shadow-lg"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full font-semibold text-ink" style={{ background: COLORS[k] }}>
                  {i + 1}
                </span>
                <span className="font-serif text-lg italic">{REASONS[k]}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </div>
    </section>
  );
}
