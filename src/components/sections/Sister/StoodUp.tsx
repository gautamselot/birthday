"use client";
import { useRef, useState } from "react";
import { Shield } from "lucide-react";
import { gsap, useGSAP, MQ, reduced } from "@/lib/gsap";
import { STOOD_UP } from "@/lib/constants";
import { burst } from "@/components/effects/burst";

/** "Be it my fault or not": tap each card to flip it. */
export default function StoodUp() {
  const root = useRef<HTMLElement>(null);
  const [flipped, setFlipped] = useState<boolean[]>(() => STOOD_UP.map(() => false));

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".su-head > *", { y: 40, opacity: 0, stagger: 0.12, scrollTrigger: { trigger: ".su-head", start: "top 85%" } });
        gsap.from(".su-card", { y: 100, rotation: (k) => (k - 1) * 10, opacity: 0, stagger: 0.15, duration: 1, ease: "back.out(1.4)", scrollTrigger: { trigger: ".su-grid", start: "top 85%" } });
      });
    },
    { scope: root },
  );

   
  const flip = contextSafe((k: number, el: HTMLElement) => {
    const now = !flipped[k];
    setFlipped((f) => f.map((v, i) => (i === k ? now : v)));
    gsap.to(el.querySelector(".su-inner"), { rotationY: now ? 180 : 0, duration: reduced() ? 0 : 0.8, ease: "back.out(1.4)" });
    if (now) {
      const r = el.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, { count: 10, glyphs: ["✦", "♥"] });
    }
  });

  const all = flipped.every(Boolean);

  return (
    <section ref={root} className="relative px-6 py-24">
      <div className="su-head text-center">
        <p className="text-sm tracking-[0.35em] text-gold uppercase">Be it my fault or not</p>
        <h2 className="mt-3 font-serif text-4xl text-cream italic md:text-6xl">You always stood up for me</h2>
        <p className="mt-4 text-blush/80">Tap each card.</p>
      </div>
      <div className="su-grid mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-3 md:gap-8">
        {STOOD_UP.map((c, k) => (
          <button
            key={c.front}
            type="button"
            onClick={(e) => flip(k, e.currentTarget)}
            aria-pressed={flipped[k]}
            aria-label={flipped[k] ? `${c.front} ${c.back}` : c.front}
            className="su-card relative h-44 md:h-64"
            style={{ perspective: 900 }}
          >
            <span className="su-inner preserve-3d relative block size-full">
              <span className="backface-hidden absolute inset-0 grid place-items-center rounded-3xl border border-white/10 bg-gradient-to-br from-plum to-wine p-6 font-serif text-2xl text-cream italic shadow-xl md:text-3xl">
                {c.front}
                <span className="absolute bottom-4 text-xs tracking-[0.3em] text-blush/60 not-italic uppercase">tap</span>
              </span>
              <span className="backface-hidden absolute inset-0 grid place-items-center rounded-3xl bg-gradient-to-br from-rose to-gold p-6 text-ink shadow-xl" style={{ transform: "rotateY(180deg)" }}>
                <span className="flex flex-col items-center gap-3">
                  <Shield className="size-8" />
                  <span className="font-serif text-2xl font-semibold italic md:text-3xl">{c.back}</span>
                </span>
              </span>
            </span>
          </button>
        ))}
      </div>
      <p className={`mt-10 text-center font-script text-4xl text-rose transition-opacity duration-700 md:text-5xl ${all ? "opacity-100" : "opacity-0"}`}>
        Every. Single. Time. ♥
      </p>
    </section>
  );
}
