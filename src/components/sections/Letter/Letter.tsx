"use client";
import { useRef } from "react";
import { Heart } from "lucide-react";
import { gsap, SplitText, useGSAP, MQ } from "@/lib/gsap";
import { FROM, LETTER, SISTER_NAME } from "@/lib/constants";

export default function Letter() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".letter-paper", {
          y: 100,
          rotation: -4,
          opacity: 0,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: { trigger: ".letter-paper", start: "top 88%" },
        });
        gsap.utils.toArray<HTMLElement>(".letter-line").forEach((p) => {
          SplitText.create(p, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 100,
                opacity: 0,
                stagger: 0.09,
                duration: 0.9,
                ease: "power3.out",
                scrollTrigger: { trigger: p, start: "top 88%" },
              }),
          });
        });
        gsap.from(".letter-seal", {
          scale: 0,
          rotation: -90,
          duration: 0.9,
          ease: "back.out(2.5)",
          scrollTrigger: { trigger: ".letter-seal", start: "top 92%" },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative px-4 py-24 md:py-32">
      <article className="letter-paper relative mx-auto max-w-2xl rounded-sm bg-cream px-7 py-12 text-wine shadow-2xl shadow-black/60 md:px-16 md:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{ backgroundImage: "repeating-linear-gradient(transparent 0 35px, #f2a7b855 35px 36px)" }}
        />
        <div className="relative">
          <p className="letter-line font-script text-5xl md:text-6xl">Dear {SISTER_NAME},</p>
          {LETTER.map((para, k) => (
            <p key={k} className="letter-line mt-6 font-serif text-lg leading-relaxed md:text-xl">
              {para}
            </p>
          ))}
          <p className="letter-line mt-10 font-serif text-lg italic md:text-xl">With all my love,</p>
          <p className="letter-line font-script text-4xl md:text-5xl">{FROM}</p>
        </div>
        <div className="letter-seal absolute -bottom-8 left-1/2 grid size-16 -translate-x-1/2 place-items-center rounded-full bg-gradient-to-br from-[#e04a6c] to-[#8a1538] shadow-lg">
          <Heart className="size-7 fill-cream/90 text-cream/90" />
        </div>
      </article>
    </section>
  );
}
