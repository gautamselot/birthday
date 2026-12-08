"use client";
import { useRef } from "react";
import Image from "next/image";
import { ChevronDown, Heart } from "lucide-react";
import { gsap, SplitText, useGSAP, MQ } from "@/lib/gsap";
import { HERO_PHOTO, HERO_PHOTO_ALT, SISTER_NAME } from "@/lib/constants";

const DELAY = 1.9; // starts while the envelope is flying away

export default function Intro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        const split = SplitText.create(".intro-hb", { type: "words,chars" });
        const tl = gsap.timeline({ delay: DELAY });
        tl.from(".intro-photo", { scale: 1.25, opacity: 0, duration: 1.8, ease: "power2.out" })
          .from(split.chars, { yPercent: 80, opacity: 0, rotation: 8, stagger: 0.05, duration: 0.8, ease: "back.out(2)" }, "-=1.2")
          .from(".intro-name", { y: 40, opacity: 0, duration: 1.1, ease: "power3.out" }, "-=0.4")
          .from(".intro-sub", { y: 20, opacity: 0, duration: 0.8, stagger: 0.12 }, "-=0.6")
          .from(".intro-hint", { opacity: 0, duration: 0.6 });
        gsap.to(".intro-hint", { y: 8, repeat: -1, yoyo: true, duration: 0.9, ease: "sine.inOut" });

        gsap.utils.toArray<HTMLElement>(".intro-petal").forEach((p) => {
          gsap.set(p, { x: gsap.utils.random(-20, 20), y: "105svh", opacity: 0 });
          gsap.to(p, {
            y: "-10svh",
            x: `+=${gsap.utils.random(-80, 80)}`,
            rotation: gsap.utils.random(-120, 120),
            opacity: 0.9,
            duration: gsap.utils.random(9, 16),
            delay: DELAY + gsap.utils.random(0, 8),
            repeat: -1,
            ease: "none",
          });
        });

        // Parallax on the way out.
        gsap.to(".intro-photo", {
          yPercent: 18,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        return () => split.revert();
      });

      mm.add(MQ.desktop, () => {
        gsap.from(".intro-polaroid", { x: 80, rotation: 20, opacity: 0, duration: 1.4, delay: DELAY + 1.2, ease: "power3.out" });
      });

      mm.add(MQ.reduce, () => {
        gsap.from(".intro-fade", { opacity: 0, duration: 1, delay: 0.6, stagger: 0.2 });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative min-h-svh overflow-hidden md:flex md:items-center">
      {Array.from({ length: 14 }, (_, i) => (
        <Heart
          key={i}
          aria-hidden
          className="intro-petal pointer-events-none absolute top-0 z-10 fill-rose/60 text-rose/60 opacity-0"
          style={{ left: `${(i * 7.3 + 3) % 100}%`, width: 10 + (i % 4) * 5, height: 10 + (i % 4) * 5 }}
        />
      ))}

      {/* Mobile: full-bleed photo with text over the fade. Desktop: arched portrait on the right. */}
      <div className="intro-fade absolute inset-x-0 top-0 h-[68svh] md:inset-auto md:top-1/2 md:right-[7vw] md:h-[78svh] md:w-[min(40vw,520px)] md:-translate-y-1/2">
        <div className="relative h-full w-full overflow-hidden [mask-image:linear-gradient(to_bottom,black_50%,transparent)] md:[mask-image:none] md:rounded-t-full md:rounded-b-3xl md:border md:border-gold/40 md:shadow-2xl md:shadow-black/50">
          <Image
            src={HERO_PHOTO}
            alt={`${SISTER_NAME} smiling in a sunlit garden`}
            fill
            preload
            sizes="(min-width: 768px) 40vw, 100vw"
            className="intro-photo object-cover object-top"
          />
          <div className="absolute inset-0 hidden bg-gradient-to-b from-transparent to-ink/40 md:block" />
        </div>
        <div className="intro-polaroid absolute -bottom-6 -left-24 hidden w-44 rotate-[-8deg] bg-cream p-2 pb-8 shadow-xl md:block">
          <div className="relative aspect-[3/4]">
            <Image src={HERO_PHOTO_ALT} alt="" fill sizes="176px" className="object-cover" />
          </div>
        </div>
      </div>

      <div className="relative z-20 flex min-h-svh flex-col justify-end px-6 pb-28 md:min-h-0 md:max-w-[50vw] md:justify-center md:pb-0 md:pl-[8vw]">
        <p className="intro-hb intro-fade font-script text-[3.6rem] leading-none text-rose md:text-8xl lg:text-9xl">Happy Birthday</p>
        <h1 className="intro-name intro-fade glow mt-3 font-serif text-6xl font-semibold tracking-tight text-cream italic md:text-8xl lg:text-[9rem]">
          {SISTER_NAME}
        </h1>
        <p className="intro-sub intro-fade mt-5 max-w-md text-lg text-blush/85 md:text-xl">
          Today the whole world is a little brighter, because it has you in it.
        </p>
        <p className="intro-sub intro-fade mt-2 text-sm tracking-[0.3em] text-gold uppercase">Scroll for your surprise</p>
      </div>

      <ChevronDown aria-hidden className="intro-hint absolute bottom-8 left-1/2 z-20 size-7 -translate-x-1/2 text-blush/80" />
    </section>
  );
}
