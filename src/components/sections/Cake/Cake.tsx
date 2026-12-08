"use client";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { motion } from "motion/react";
import { gsap, ScrollTrigger, useGSAP, MQ, reduced } from "@/lib/gsap";
import { NICK } from "@/lib/constants";
import { music } from "@/lib/audio";
import { useMicBlow } from "@/hooks/useMicBlow";
import { fireConfetti } from "@/components/effects/confetti";

type State = "waiting" | "asking" | "listening" | "countdown" | "blown" | "done";
const CANDLES = 5;
const GIVE_UP_MS = 30_000; // if no blow is heard, the candles go out on their own
const ASK_MS = 12_000; // the permission prompt was ignored or dismissed

export default function Cake() {
  const root = useRef<HTMLElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const release = useRef<(() => void) | null>(null);
  const [state, setState] = useState<State>("waiting");
  const [count, setCount] = useState(3);
  const [wish, setWish] = useState("");
  const [sent, setSent] = useState(false);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".cake-tier", { y: -60, opacity: 0, stagger: 0.18, duration: 0.9, ease: "bounce.out", scrollTrigger: { trigger: ".cake", start: "top 75%" } });
        gsap.from(".cake-candle", { scaleY: 0, transformOrigin: "bottom", stagger: 0.08, duration: 0.5, ease: "back.out(2)", scrollTrigger: { trigger: ".cake", start: "top 60%" } });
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
        gsap.to(".cake-spark", { scale: 0, opacity: 0, duration: 0.6, stagger: { each: 0.15, repeat: -1, from: "random" }, ease: "power1.in" });
        gsap.from(".cake-copy > *", { y: 30, opacity: 0, stagger: 0.1, scrollTrigger: { trigger: ".cake-copy", start: "top 85%" } });
      });
    },
    { scope: root },
  );

  // eslint-disable-next-line react-hooks/refs -- contextSafe only wraps the handler; refs are read when it runs, not during render
  const blowOut = contextSafe(() => {
    release.current?.();
    release.current = null;
    setState("blown");
    const rm = reduced();
    gsap.killTweensOf(".cake-flame, .cake-spark");
    gsap.to(".cake-flame, .cake-spark", { scale: 0, opacity: 0, duration: rm ? 0 : 0.35, stagger: 0.04, ease: "power2.in" });
    if (!rm) {
      gsap.fromTo(".cake-smoke", { y: 0, opacity: 0.7, scale: 0.6 }, { y: -80, opacity: 0, scale: 2, duration: 2, stagger: 0.07, ease: "power1.out" });
      gsap.to(".cake", { rotation: 2, duration: 0.08, yoyo: true, repeat: 5, ease: "none" });
    }
    const r = root.current?.querySelector(".cake")?.getBoundingClientRect();
    setTimeout(() => fireConfetti(r ? { x: (r.left + r.width / 2) / innerWidth, y: r.top / innerHeight } : undefined, 220), 400);
  });

  const { start, stop } = useMicBlow(blowOut);

  // Automatic, no buttons: if the mic is unavailable (or hears nothing for too long), count down and blow for her.
  const counting = useRef(false);
  const countdown = () => {
    if (counting.current) return;
    counting.current = true;
    stop();
    release.current?.();
    release.current = null;
    setState("countdown");
    let n = 3;
    setCount(n);
    const id = setInterval(() => {
      n--;
      if (n > 0) setCount(n);
      else {
        clearInterval(id);
        blowOut();
      }
    }, 1000);
  };

  const listen = async () => {
    setState("asking");
    release.current = music.hold(); // the song would be "heard" as blowing
    try {
      await start((v) => {
        if (meter.current) meter.current.style.transform = `scaleX(${v})`;
      });
      setState((s) => (s === "asking" ? "listening" : s));
    } catch {
      countdown();
    }
  };

  // Start listening the moment the cake is on screen.
  useGSAP(
    () => {
      ScrollTrigger.create({ trigger: ".cake", start: "top 55%", once: true, onEnter: () => void listen() });
    },
    { scope: root },
  );

  useEffect(() => {
    if (state !== "listening" && state !== "asking") return;
    const id = setTimeout(countdown, state === "asking" ? ASK_MS : GIVE_UP_MS);
    return () => clearTimeout(id);
  });

   
  const sendWish = contextSafe(() => {
    if (!wish.trim() || sent) return false;
    setSent(true);
    if (!reduced()) gsap.to(".cake-wish", { y: -400, x: 60, scale: 0.1, rotation: 40, opacity: 0, duration: 1.4, ease: "power2.in" });
    return true;
  });

  const finish = () => {
    const flew = sendWish();
    setTimeout(() => {
      setState("done");
      root.current?.removeAttribute("data-autoscroll-stop");
      const next = root.current?.nextElementSibling as HTMLElement | null;
      next?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" });
    }, flew ? 1500 : 0);
  };

  const blown = state === "blown" || state === "done";

  return (
    <section
      id="cake"
      ref={root}
      data-autoscroll-stop
      className="relative flex min-h-svh flex-col items-center justify-center gap-10 px-6 py-20 md:flex-row md:gap-24"
    >
      <div className="cake relative mt-20 w-[min(78vw,340px)] md:w-[400px]">
        <div className="absolute inset-x-[18%] -top-[68px] flex justify-between">
          {Array.from({ length: CANDLES }, (_, k) => (
            <span key={k} className="cake-candle relative h-[70px] w-3 rounded-sm bg-[repeating-linear-gradient(135deg,#fff4ec_0_6px,#f2a7b8_6px_12px)]">
              <span className="cake-smoke pointer-events-none absolute -top-8 left-1/2 size-5 -translate-x-1/2 rounded-full bg-white/40 opacity-0 blur-sm" />
              <span className="cake-flame absolute -top-7 left-1/2 h-7 w-4 -translate-x-1/2 origin-bottom rounded-[50%_50%_45%_45%/65%_65%_35%_35%] bg-[radial-gradient(circle_at_50%_75%,#fff7c2_0%,#ffc94a_40%,#ff7a1a_75%,transparent_76%)] shadow-[0_0_24px_8px_rgba(255,180,60,0.45)]" />
              {!blown && [0, 1, 2].map((j) => (
                <span key={j} className="cake-spark absolute size-1 rounded-full bg-[#fff7c2]" style={{ top: -30 - j * 6, left: j % 2 ? -6 : 14 }} />
              ))}
            </span>
          ))}
        </div>
        <div className="cake-tier relative mx-auto h-16 w-[64%] rounded-t-2xl bg-gradient-to-b from-[#ffe3ea] to-[#f5b9c7]">
          <Drips color="#fff4ec" />
          <p className="absolute inset-x-0 bottom-0 text-center font-script text-3xl text-wine">{NICK}</p>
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
          <p className="absolute inset-x-0 bottom-3 text-center font-serif text-sm tracking-[0.4em] text-wine/70 uppercase">9 · 12</p>
        </div>
        <div className="cake-tier mx-auto h-4 w-[110%] -translate-x-[4.5%] rounded-full bg-gradient-to-b from-gold to-[#a8834f] shadow-xl shadow-black/50" />
      </div>

      <div className="cake-copy w-full max-w-sm text-center md:text-left">
        <p className="text-sm tracking-[0.35em] text-gold uppercase">Make a wish</p>
        <h2 className="mt-3 font-serif text-5xl text-cream italic md:text-6xl">{blown ? "Wish time ✨" : "Blow the candles"}</h2>

        {(state === "waiting" || state === "asking") && (
          <p className="mt-5 text-blush/85">
            Close your eyes, make a wish, and blow on your screen. The cake listens through your microphone just
            for this moment. Nothing is recorded or saved.
          </p>
        )}
        {state === "listening" && (
          <>
            <p className="mt-5 text-lg text-blush/85">I&apos;m listening… blow now! 🌬️</p>
            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div ref={meter} className="h-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-rose to-gold" />
            </div>
          </>
        )}
        {state === "countdown" && (
          <p className="mt-5 text-blush/85">
            Close your eyes and make a wish…
            <span className="ml-3 font-serif text-5xl text-gold tabular-nums">{count}</span>
          </p>
        )}
        {blown &&
          (!sent ? (
            <div className="cake-wish mt-5 flex flex-col gap-3">
              <label htmlFor="wish" className="text-blush/85">
                Whisper your wish to the stars (optional). It stays secret and is never saved.
              </label>
              <input
                id="wish"
                value={wish}
                onChange={(e) => setWish(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && state === "blown" && finish()}
                maxLength={120}
                placeholder="I wish…"
                autoComplete="off"
                className="rounded-2xl border border-white/15 bg-plum/70 px-4 py-3 text-cream placeholder:text-blush/40 focus:border-rose focus:outline-none"
              />
            </div>
          ) : (
            <p className="mt-5 text-lg text-blush/85">Sent to the stars ⭐ May every wish come true.</p>
          ))}
        {state === "blown" && (
          <motion.button
            type="button"
            onClick={finish}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-rose px-8 py-3 font-medium text-ink shadow-lg shadow-rose/20"
          >
            <Check className="size-4" /> Done
          </motion.button>
        )}
      </div>
    </section>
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
