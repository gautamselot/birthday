"use client";
import { useRef } from "react";
import { PartyPopper, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { gsap, SplitText, useGSAP, MQ } from "@/lib/gsap";
import { FROM, NICK } from "@/lib/constants";
import Fireworks from "@/components/effects/Fireworks";
import { fireConfetti } from "@/components/effects/confetti";

export default function Finale() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const split = SplitText.create(".fin-title", { type: "words,chars" });
        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: "top 55%",
              onEnter: () => fireConfetti({ x: 0.5, y: 0.35 }, 220),
            },
          })
          .from(split.chars, { y: 80, opacity: 0, rotation: () => gsap.utils.random(-30, 30), scale: 0.4, stagger: 0.04, duration: 0.9, ease: "back.out(2)" })
          .from(".fin-name", { scale: 0.6, opacity: 0, duration: 1, ease: "elastic.out(1, 0.5)" }, "-=0.4")
          .from(".fin-rest > *", { y: 30, opacity: 0, stagger: 0.12, duration: 0.7 }, "-=0.5");
        return () => split.revert();
      });
    },
    { scope: root },
  );

  return (
    <section id="finale" ref={root} className="safe-pb relative cursor-crosshair flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 py-24 text-center">
      <Fireworks className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-wine/50 to-transparent" />
      <h2 className="fin-title relative font-script text-7xl leading-none text-rose md:text-[10rem]">Happy Birthday</h2>
      <p className="fin-name glow relative mt-4 font-serif text-6xl font-semibold text-cream italic md:text-9xl">{NICK}</p>
      <div className="fin-rest relative mt-8 flex flex-col items-center">
        <p className="max-w-md text-lg text-blush/85">
          To my big sister, my guiding light, and the most beautiful bride-to-be. Happy birthday. I love you endlessly. ♥
        </p>
        <p className="mt-3 font-script text-3xl text-gold">{FROM}</p>
        <p className="mt-6 text-xs tracking-[0.3em] text-blush/60 uppercase">Tap anywhere for fireworks</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.04 }}
            onClick={() => fireConfetti({ x: 0.5, y: 0.6 }, 220)}
            className="inline-flex items-center gap-2 rounded-full bg-rose px-6 py-3 font-medium text-ink shadow-lg shadow-rose/20"
          >
            <PartyPopper className="size-4" /> Celebrate again
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.04 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-2 rounded-full border border-rose/60 px-6 py-3 font-medium text-rose"
          >
            <RotateCcw className="size-4" /> Back to the start
          </motion.button>
        </div>
      </div>
    </section>
  );
}
