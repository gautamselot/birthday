"use client";
import { useRef } from "react";
import Image from "next/image";
import { ChevronDown, Heart } from "lucide-react";
import { gsap, SplitText, useGSAP, MQ, reduced } from "@/lib/gsap";
import { HERO_PHOTO, NAME, NICK, SOLO_PHOTOS } from "@/lib/constants";
import { fireConfetti } from "@/components/effects/confetti";

const DELAY = 1.9; // starts while the envelope is flying away

export default function Intro() {
  const root = useRef<HTMLElement>(null);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        const split = SplitText.create(".intro-hb", { type: "words,chars" });
        const tl = gsap.timeline({ delay: DELAY });
        tl.from(".intro-photo", { scale: 1.3, opacity: 0, duration: 1.8, ease: "power2.out" })
          .from(split.chars, { yPercent: 80, opacity: 0, rotation: 8, stagger: 0.05, duration: 0.8, ease: "back.out(2)" }, "-=1.2")
          .to(".intro-name", { duration: 1.4, scrambleText: { text: NAME, chars: "♥✦CHAITLU", speed: 0.6, revealDelay: 0.3 } }, "-=0.5")
          .from(".intro-nick", { y: 20, opacity: 0, duration: 0.6 }, "-=0.4")
          .from(".intro-date > *", { rotationX: -100, opacity: 0, transformOrigin: "50% 0%", stagger: 0.15, duration: 0.8, ease: "back.out(1.8)" }, "-=0.3")
          .from(".intro-sub", { y: 20, opacity: 0, duration: 0.8, stagger: 0.12 }, "-=0.4")
          .from(".intro-hint", { opacity: 0, duration: 0.6 });
        gsap.to(".intro-hint", { y: 8, repeat: -1, yoyo: true, duration: 0.9, ease: "sine.inOut" });

        gsap.utils.toArray<HTMLElement>(".intro-petal").forEach((p) => {
          gsap.fromTo(
            p,
            { y: "105svh", x: 0, rotation: 0, opacity: 0 },
            {
              y: "-10svh",
              x: () => gsap.utils.random(-80, 80),
              rotation: () => gsap.utils.random(-160, 160),
              opacity: 0.9,
              duration: () => gsap.utils.random(9, 16),
              delay: DELAY + gsap.utils.random(0, 8),
              repeat: -1,
              repeatRefresh: true,
              ease: "none",
            },
          );
        });

        gsap.to(".intro-photo", {
          yPercent: 18,
          scale: 1.08,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".intro-text", {
          yPercent: -30,
          opacity: 0.2,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        return () => split.revert();
      });

      mm.add(MQ.desktop, () => {
        gsap.from(".intro-polaroid", { x: 80, rotation: 20, opacity: 0, duration: 1.4, delay: DELAY + 1.2, ease: "power3.out" });
        gsap.to(".intro-polaroid", { rotation: -2, y: -10, duration: 3, yoyo: true, repeat: -1, ease: "sine.inOut", delay: DELAY + 2.6 });
      });

      mm.add(MQ.reduce, () => {
        gsap.set(".intro-name", { textContent: NAME });
        gsap.from(".intro-fade", { opacity: 0, duration: 1, delay: 0.6, stagger: 0.2 });
      });
    },
    { scope: root },
  );

  // Tap her name: confetti and a happy wiggle.
  const celebrate = contextSafe((e: React.MouseEvent) => {
    fireConfetti({ x: e.clientX / innerWidth, y: e.clientY / innerHeight }, 90);
    if (!reduced())
      gsap.fromTo(".intro-name", { rotation: -6, scale: 1.12 }, { rotation: 0, scale: 1, duration: 0.9, ease: "elastic.out(1.2, 0.3)" });
  });

  return (
    <section id="home" ref={root} className="relative min-h-svh overflow-hidden md:flex md:items-center">
      {Array.from({ length: 16 }, (_, i) => (
        <Heart
          key={i}
          aria-hidden
          className="intro-petal pointer-events-none absolute top-0 z-10 fill-rose/60 text-rose/60 opacity-0"
          style={{ left: `${(i * 7.3 + 3) % 100}%`, width: 10 + (i % 4) * 5, height: 10 + (i % 4) * 5 }}
        />
      ))}

      <div className="intro-fade absolute inset-x-0 top-0 h-[66svh] md:inset-auto md:top-1/2 md:right-[7vw] md:h-[78svh] md:w-[min(38vw,500px)] md:-translate-y-1/2">
        <div className="relative h-full w-full overflow-hidden [mask-image:linear-gradient(to_bottom,black_50%,transparent)] md:rounded-t-full md:rounded-b-3xl md:border md:border-gold/40 md:shadow-2xl md:shadow-black/50 md:[mask-image:none]">
          <Image src={HERO_PHOTO} alt={`${NAME} smiling in a sunlit garden`} fill preload sizes="(min-width: 768px) 38vw, 100vw" className="intro-photo object-cover object-top" />
        </div>
        <div className="intro-polaroid absolute -bottom-6 -left-24 hidden w-44 rotate-[-8deg] bg-cream p-2 pb-8 shadow-xl md:block">
          <div className="relative aspect-[3/4]">
            <Image src={SOLO_PHOTOS[11]} alt="" fill sizes="176px" className="object-cover" />
          </div>
          <p className="mt-1 text-center font-script text-xl text-wine">birthday girl</p>
        </div>
      </div>

      <div className="intro-text relative z-20 flex min-h-svh flex-col justify-end px-6 pb-24 md:min-h-0 md:max-w-[52vw] md:justify-center md:pb-0 md:pl-[8vw]">
        <div className="intro-date intro-fade mb-5 flex gap-2" style={{ perspective: 600 }}>
          <span className="rounded-lg bg-cream px-3 py-1 font-serif text-2xl font-bold text-wine shadow-lg md:text-3xl">09</span>
          <span className="rounded-lg bg-rose px-3 py-1 font-serif text-2xl font-bold tracking-widest text-ink shadow-lg md:text-3xl">DEC</span>
        </div>
        <p className="intro-hb intro-fade font-script text-[3.6rem] leading-none text-rose md:text-8xl lg:text-9xl">Happy Birthday</p>
        <button type="button" onClick={celebrate} className="mt-3 w-fit text-left" aria-label={`${NAME}: tap to celebrate`}>
          <h1 className="intro-name intro-fade gold-text font-serif text-6xl font-semibold tracking-tight italic md:text-8xl lg:text-[8.5rem]">
            &nbsp;
          </h1>
        </button>
        <p className="intro-nick intro-fade mt-1 font-script text-3xl text-blush md:text-4xl">our {NICK} ♥</p>
        <p className="intro-sub intro-fade mt-4 max-w-md text-lg text-blush/85 md:text-xl">
          The big sister, the guiding light, and this year the bride-to-be. Today is all about you.
        </p>
        <p className="intro-sub intro-fade mt-3 text-xs tracking-[0.3em] text-gold uppercase">Tap her name · then scroll</p>
      </div>

      <ChevronDown aria-hidden className="intro-hint absolute bottom-6 left-1/2 z-20 size-7 -translate-x-1/2 text-blush/80" />
    </section>
  );
}
