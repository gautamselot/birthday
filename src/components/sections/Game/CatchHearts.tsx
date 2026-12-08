"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Play, RotateCcw } from "lucide-react";
import { gsap, useGSAP, MQ, reduced } from "@/lib/gsap";
import { NICK } from "@/lib/constants";
import { burst } from "@/components/effects/burst";
import { fireConfetti } from "@/components/effects/confetti";

const SECONDS = 20;
const GOAL = 20;
// Hearts are worth 1; the rarer cake is worth 3.
const ITEMS = [
  { g: "💖", pts: 1 },
  { g: "💗", pts: 1 },
  { g: "💝", pts: 1 },
  { g: "🌸", pts: 1 },
  { g: "🎂", pts: 3 },
];

type State = "idle" | "playing" | "over";

/** Tap the falling hearts before they reach the ground. */
export default function CatchHearts() {
  const root = useRef<HTMLElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>("idle");
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(SECONDS);
  const [best, setBest] = useState(0);
  const caught = useRef(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".cg-head > *", { y: 40, opacity: 0, stagger: 0.12, scrollTrigger: { trigger: ".cg-head", start: "top 85%" } });
        gsap.from(".cg-box", { y: 60, scale: 0.94, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".cg-box", start: "top 85%" } });
        gsap.to(".cg-idle", { y: -10, duration: 1.2, yoyo: true, repeat: -1, ease: "sine.inOut", stagger: 0.2 });
      });
    },
    { scope: root },
  );

  // Rain + clock while playing. Nodes are created here (not by React) so the rain never re-renders the section.
  useEffect(() => {
    if (state !== "playing") return;
    const box = field.current!;
    const spawn = () => {
      const item = ITEMS[Math.random() < 0.12 ? 4 : (Math.random() * 4) | 0];
      const el = document.createElement("button");
      el.type = "button";
      el.textContent = item.g;
      el.setAttribute("aria-label", item.pts > 1 ? "Catch the cake" : "Catch the heart");
      el.className = "absolute top-0 left-0 grid size-14 place-items-center text-4xl md:size-16 md:text-5xl select-none touch-manipulation";
      box.appendChild(el);
      const w = box.offsetWidth - 64;
      const h = box.offsetHeight;
      const x = Math.random() * w;
      let tween: gsap.core.Tween;
      if (reduced()) {
        gsap.set(el, { x, y: Math.random() * (h - 80) });
        tween = gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3, yoyo: true, repeat: 1, repeatDelay: 1.2, onComplete: () => el.remove() });
      } else {
        tween = gsap.fromTo(
          el,
          { x, y: -70, rotation: gsap.utils.random(-30, 30) },
          { y: h + 10, x: x + gsap.utils.random(-40, 40), rotation: gsap.utils.random(-40, 40), duration: item.pts > 1 ? gsap.utils.random(1.6, 2.2) : gsap.utils.random(2.4, 3.6), ease: "none", onComplete: () => el.remove() },
        );
      }
      el.addEventListener(
        "pointerdown",
        (e) => {
          tween.kill();
          el.disabled = true;
          caught.current += item.pts;
          setScore(caught.current);
          burst(e.clientX, e.clientY, { count: item.pts > 1 ? 20 : 10 });
          el.textContent = `+${item.pts}`;
          el.className += " font-serif font-semibold text-wine text-2xl md:text-3xl";
          gsap.to(el, { y: "-=50", scale: 1.3, opacity: 0, duration: reduced() ? 0.2 : 0.6, ease: "power2.out", onComplete: () => el.remove() });
        },
        { once: true },
      );
    };
    const rain = setInterval(spawn, innerWidth < 768 ? 520 : 420);
    const clock = setInterval(() => setLeft((t) => Math.max(0, t - 1)), 1000);
    const end = setTimeout(() => {
      setState("over");
      setBest((b) => Math.max(b, caught.current));
      if (caught.current >= GOAL) fireConfetti({ x: 0.5, y: 0.45 }, 200);
    }, SECONDS * 1000);
    return () => {
      clearInterval(rain);
      clearInterval(clock);
      clearTimeout(end);
      gsap.killTweensOf(box.children);
      box.replaceChildren();
    };
  }, [state]);


  const play = () => {
    caught.current = 0;
    setScore(0);
    setLeft(SECONDS);
    setState("playing");
  };

  const won = score >= GOAL;

  return (
    <section id="game" ref={root} className="relative px-4 py-24" {...(state === "playing" ? { "data-autoscroll-stop": "" } : {})}>
      <div className="cg-head text-center">
        <p className="text-sm tracking-[0.35em] text-gold uppercase">A little game for you</p>
        <h2 className="mt-3 font-serif text-4xl text-wine italic md:text-6xl">Catch the love</h2>
        <p className="mx-auto mt-4 max-w-md text-mauve">
          Catch {GOAL} points of love in {SECONDS} seconds. Hearts are 1, cakes are 3.
        </p>
      </div>

      <div className="cg-box relative mx-auto mt-10 h-[62svh] max-w-3xl overflow-hidden rounded-[2rem] border border-white bg-gradient-to-b from-[#fff0f4] via-[#fff8f3] to-[#fde4ec] shadow-xl shadow-wine/10 md:h-[64svh]">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-4 font-serif text-lg text-wine tabular-nums md:text-xl">
          <span>♥ {score}</span>
          {state === "playing" && <span>{left}s</span>}
        </div>
        <div className="pointer-events-none absolute inset-x-6 top-14 z-20 h-1.5 overflow-hidden rounded-full bg-rose/15">
          <div className="h-full origin-left rounded-full bg-gradient-to-r from-rose to-gold transition-transform duration-300" style={{ transform: `scaleX(${Math.min(1, score / GOAL)})` }} />
        </div>

        <div ref={field} className="absolute inset-0 z-10" />

        {state !== "playing" && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-5 px-6 text-center">
            {state === "idle" ? (
              <div className="flex gap-3 text-5xl md:text-6xl" aria-hidden>
                <span className="cg-idle">💖</span>
                <span className="cg-idle">🎂</span>
                <span className="cg-idle">💗</span>
              </div>
            ) : (
              <>
                <p className="font-serif text-5xl text-wine md:text-6xl">{score}</p>
                <p className="max-w-sm font-script text-3xl text-rose md:text-4xl">
                  {won ? `You win, ${NICK}! Prize: one free "you're right" from me 😌` : "So close! One more try?"}
                </p>
                {best > 0 && <p className="text-sm text-mauve">Best: {best}</p>}
              </>
            )}
            <motion.button
              type="button"
              onClick={play}
              whileTap={{ scale: 0.93 }}
              whileHover={{ scale: 1.05 }}
              className="inline-flex items-center gap-2 rounded-full bg-rose px-8 py-3 font-medium text-ink shadow-lg shadow-rose/30"
            >
              {state === "idle" ? <Play className="size-4" /> : <RotateCcw className="size-4" />}
              {state === "idle" ? "Play" : "Play again"}
            </motion.button>
          </div>
        )}
      </div>
    </section>
  );
}
