"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Sparkles } from "lucide-react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { HEART_PHOTOS } from "@/lib/constants";
import HeartWall from "./HeartWall";

const SLIDE_MS = 3200;

export default function HeartPhoto() {
  const root = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const [wall, setWall] = useState(false);

  // Cycle the couple photos inside the heart.
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % HEART_PHOTOS.length), SLIDE_MS);
    return () => clearInterval(id);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".hp-heart", {
          scale: 0.4,
          rotation: -12,
          opacity: 0,
          duration: 1.4,
          ease: "elastic.out(1, 0.6)",
          scrollTrigger: { trigger: ".hp-heart", start: "top 80%" },
        });
        gsap.from(".hp-text > *", {
          y: 40,
          opacity: 0,
          stagger: 0.12,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: ".hp-text", start: "top 85%" },
        });
        // Heartbeat: lub-dub, rest.
        gsap
          .timeline({ repeat: -1, repeatDelay: 0.7 })
          .to(".hp-beat", { scale: 1.06, duration: 0.14, ease: "power1.out" })
          .to(".hp-beat", { scale: 1, duration: 0.18, ease: "power1.in" })
          .to(".hp-beat", { scale: 1.04, duration: 0.12, ease: "power1.out" })
          .to(".hp-beat", { scale: 1, duration: 0.3, ease: "power2.in" });
        gsap.utils.toArray<HTMLElement>(".hp-orbit").forEach((el, k) => {
          gsap.to(el, {
            y: gsap.utils.random(-30, -12),
            x: gsap.utils.random(-14, 14),
            rotation: gsap.utils.random(-25, 25),
            duration: gsap.utils.random(1.6, 2.8),
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: k * 0.2,
          });
        });
      });
      mm.add(MQ.reduce, () => {
        gsap.from(".hp-heart, .hp-text", { opacity: 0, duration: 1, scrollTrigger: { trigger: root.current, start: "top 70%" } });
      });
    },
    { scope: root },
  );

  return (
    <section id="heart" ref={root} className="relative flex min-h-svh flex-col items-center justify-center gap-10 px-6 py-24 md:flex-row-reverse md:gap-20 md:px-[8vw]">
      <div className="hp-text max-w-md text-center md:text-left">
        <p className="text-sm tracking-[0.35em] text-gold uppercase">Two hearts, one beat</p>
        <h2 className="mt-3 font-serif text-5xl text-cream italic md:text-7xl">You two.</h2>
        <p className="mt-5 text-lg text-blush/85">
          Every picture of you two says the same thing: you found your person. Tap the heart and watch
          your moments come together.
        </p>
        <motion.button
          type="button"
          onClick={() => setWall(true)}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          className="mt-8 hidden items-center gap-2 rounded-full bg-rose px-6 py-3 font-medium text-ink shadow-lg shadow-rose/20 md:inline-flex"
        >
          <Sparkles className="size-4" /> Open the heart
        </motion.button>
      </div>

      <div className="hp-heart relative">
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Heart
            key={k}
            aria-hidden
            className="hp-orbit absolute fill-rose text-rose"
            style={{
              width: 14 + (k % 3) * 8,
              height: 14 + (k % 3) * 8,
              left: `${[2, 88, 94, 6, 50, 72][k]}%`,
              top: `${[18, 10, 62, 70, -6, 96][k]}%`,
              opacity: 0.55 + (k % 3) * 0.15,
            }}
          />
        ))}
        <button
          type="button"
          onClick={() => setWall(true)}
          aria-label="Open the heart to see all the photos"
          className="hp-beat block w-[min(86vw,420px)] outline-none md:w-[min(42vw,540px)]"
        >
          <div className="heart-mask relative aspect-[100/92] w-full bg-plum">
            <AnimatePresence initial={false}>
              <motion.div
                key={i}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.15 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ opacity: { duration: 1.1 }, scale: { duration: SLIDE_MS / 1000 + 1.2, ease: "linear" } }}
              >
                <Image
                  src={HEART_PHOTOS[i]}
                  alt="The two of them together"
                  fill
                  sizes="(min-width: 768px) 42vw, 86vw"
                  className="object-cover object-[50%_25%]"
                />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-wine/40 to-transparent" />
          </div>
          {/* Preload the next photo so the crossfade never flashes. */}
          <Image src={HEART_PHOTOS[(i + 1) % HEART_PHOTOS.length]} alt="" width={1} height={1} sizes="(min-width: 768px) 42vw, 86vw" className="sr-only" />
        </button>
        <p className="mt-6 text-center text-sm tracking-[0.3em] text-blush/80 uppercase md:hidden">Tap the heart ♥</p>
      </div>

      {wall && <HeartWall onClose={() => setWall(false)} />}
    </section>
  );
}
