"use client";
import { useRef, useState } from "react";
import { Mic, Hand, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { music } from "@/lib/audio";
import { useMicBlow } from "@/hooks/useMicBlow";
import { fireConfetti } from "@/components/effects/confetti";

type State = "idle" | "asking" | "listening" | "denied" | "blown";
const CANDLES = 5;

export default function Cake() {
  const root = useRef<HTMLElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const release = useRef<(() => void) | null>(null);
  const [state, setState] = useState<State>("idle");

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".cake-tier", {
          y: -60,
          opacity: 0,
          stagger: 0.18,
          duration: 0.9,
          ease: "bounce.out",
          scrollTrigger: { trigger: ".cake", start: "top 75%" },
        });
        gsap.from(".cake-candle", {
          scaleY: 0,
          transformOrigin: "bottom",
          stagger: 0.08,
          duration: 0.5,
          ease: "back.out(2)",
          scrollTrigger: { trigger: ".cake", start: "top 60%" },
        });
        gsap.utils.toArray<HTMLElement>(".cake-flame").forEach((f) => {
          gsap.to(f, {
            scaleY: () => gsap.utils.random(0.85, 1.2),
            scaleX: () => gsap.utils.random(0.85, 1.1),
            rotation: () => gsap.utils.random(-6, 6),
            duration: () => gsap.utils.random(0.08, 0.18),
            repeat: -1,
            repeatRefresh: true,
            ease: "none",
          });
        });
        gsap.from(".cake-copy > *", {
          y: 30,
          opacity: 0,
          stagger: 0.1,
          scrollTrigger: { trigger: ".cake-copy", start: "top 85%" },
        });
      });
    },
    { scope: root },
  );

  // eslint-disable-next-line react-hooks/refs -- contextSafe only wraps the handler; refs are read on click, not during render
  const blowOut = contextSafe(() => {
    release.current?.();
    release.current = null;
    setState("blown");
    root.current?.removeAttribute("data-autoscroll-stop");
    const reduce = matchMedia(MQ.reduce).matches;
    gsap.killTweensOf(".cake-flame");
    gsap.to(".cake-flame", { scale: 0, opacity: 0, duration: reduce ? 0 : 0.35, stagger: 0.07, ease: "power2.in" });
    if (!reduce) {
      gsap.fromTo(
        ".cake-smoke",
        { y: 0, opacity: 0.7, scale: 0.6 },
        { y: -70, opacity: 0, scale: 1.8, duration: 1.8, stagger: 0.07, ease: "power1.out" },
      );
      gsap.to(".cake", { rotation: 2, duration: 0.08, yoyo: true, repeat: 5, ease: "none" });
    }
    const r = root.current?.querySelector(".cake")?.getBoundingClientRect();
    setTimeout(() => fireConfetti(r ? { x: (r.left + r.width / 2) / innerWidth, y: r.top / innerHeight } : undefined), 400);
  });

  const { start, stop } = useMicBlow(blowOut);

  const listen = async () => {
    setState("asking");
    release.current = music.hold(); // the song would be "heard" as blowing
    try {
      await start((v) => {
        if (meter.current) meter.current.style.transform = `scaleX(${v})`;
      });
      setState((s) => (s === "asking" ? "listening" : s));
    } catch {
      release.current?.();
      release.current = null;
      setState((s) => (s === "blown" ? s : "denied"));
    }
  };

  const tapBlow = () => {
    stop();
    blowOut();
  };

  const blown = state === "blown";

  return (
    <section
      ref={root}
      data-autoscroll-stop
      className="relative flex min-h-svh flex-col items-center justify-center gap-10 px-6 py-20 md:flex-row md:gap-24"
    >
      <div className="cake relative mt-16 w-[min(78vw,340px)] md:w-[400px]">
        {/* candles */}
        <div className="absolute inset-x-[18%] -top-[68px] flex justify-between">
          {Array.from({ length: CANDLES }, (_, k) => (
            <button
              key={k}
              type="button"
              onClick={tapBlow}
              disabled={blown}
              aria-label="Blow out the candles"
              className="cake-candle relative h-[70px] w-3 rounded-sm bg-[repeating-linear-gradient(135deg,#fff4ec_0_6px,#f2a7b8_6px_12px)]"
            >
              <span className="cake-smoke pointer-events-none absolute -top-8 left-1/2 size-5 -translate-x-1/2 rounded-full bg-white/40 opacity-0 blur-sm" />
              <span className="cake-flame absolute -top-7 left-1/2 h-7 w-4 -translate-x-1/2 origin-bottom rounded-[50%_50%_45%_45%/65%_65%_35%_35%] bg-[radial-gradient(circle_at_50%_75%,#fff7c2_0%,#ffc94a_40%,#ff7a1a_75%,transparent_76%)] shadow-[0_0_24px_8px_rgba(255,180,60,0.45)]" />
            </button>
          ))}
        </div>
        {/* tiers */}
        <div className="cake-tier relative mx-auto h-16 w-[64%] rounded-t-2xl bg-gradient-to-b from-[#ffe3ea] to-[#f5b9c7]">
          <Drips color="#fff4ec" />
        </div>
        <div className="cake-tier relative mx-auto h-20 w-[82%] rounded-t-xl bg-gradient-to-b from-[#c9748e] to-[#9c4467]">
          <Drips color="#ffd9e0" />
          <div className="absolute inset-x-0 bottom-3 flex justify-around">
            {Array.from({ length: 7 }, (_, k) => (
              <span key={k} className="size-2 rounded-full bg-gold" />
            ))}
          </div>
        </div>
        <div className="cake-tier relative h-24 w-full rounded-t-xl bg-gradient-to-b from-[#ffe3ea] to-[#e9a3b5]">
          <Drips color="#c9748e" />
        </div>
        <div className="cake-tier mx-auto h-4 w-[110%] -translate-x-[4.5%] rounded-full bg-gradient-to-b from-gold to-[#a8834f] shadow-xl shadow-black/50" />
      </div>

      <div className="cake-copy max-w-sm text-center md:text-left">
        <p className="text-sm tracking-[0.35em] text-gold uppercase">Make a wish</p>
        <h2 className="mt-3 font-serif text-5xl text-cream italic md:text-6xl">{blown ? "Wish sent ✨" : "Blow the candles"}</h2>

        {state === "idle" && (
          <>
            <p className="mt-5 text-blush/85">
              Close your eyes, make a wish, and blow on your phone. I&apos;ll use your microphone just to hear
              you blow. Nothing is recorded or saved, and the music pauses for a moment.
            </p>
            <Buttons onMic={listen} onTap={tapBlow} />
          </>
        )}
        {state === "asking" && <p className="mt-5 text-blush/85">Allow the microphone when your browser asks…</p>}
        {state === "listening" && (
          <>
            <p className="mt-5 text-blush/85">Listening… blow now! 🌬️</p>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div ref={meter} className="h-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-rose to-gold" />
            </div>
            <button type="button" onClick={tapBlow} className="mt-5 text-sm text-blush/70 underline underline-offset-4">
              Not working? Tap to blow instead
            </button>
          </>
        )}
        {state === "denied" && (
          <>
            <p className="mt-5 text-blush/85">No microphone? No problem. Just tap the candles or the button.</p>
            <Buttons onTap={tapBlow} />
          </>
        )}
        {blown && (
          <p className="mt-5 text-lg text-blush/85">
            May every single wish come true this year. <Sparkles className="inline size-4 text-gold" />
          </p>
        )}
      </div>
    </section>
  );
}

function Buttons({ onMic, onTap }: { onMic?: () => void; onTap: () => void }) {
  return (
    <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row md:items-start">
      {onMic && (
        <motion.button
          type="button"
          onClick={onMic}
          whileTap={{ scale: 0.95 }}
          className="inline-flex items-center gap-2 rounded-full bg-rose px-6 py-3 font-medium text-ink shadow-lg shadow-rose/20"
        >
          <Mic className="size-4" /> Blow with mic
        </motion.button>
      )}
      <motion.button
        type="button"
        onClick={onTap}
        whileTap={{ scale: 0.95 }}
        className="inline-flex items-center gap-2 rounded-full border border-rose/60 px-6 py-3 font-medium text-rose"
      >
        <Hand className="size-4" /> Tap to blow
      </motion.button>
    </div>
  );
}

function Drips({ color }: { color: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 12" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-4 w-full">
      <path
        fill={color}
        d="M0 0H100V5C96 5 96 11 92 11S88 5 84 5 80 9 76 9 72 4 68 4 64 12 60 12 56 5 52 5 48 8 44 8 40 4 36 4 32 10 28 10 24 5 20 5 16 9 12 9 8 4 4 4 0 7 0 7Z"
      />
    </svg>
  );
}
