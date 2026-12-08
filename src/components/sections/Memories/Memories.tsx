"use client";
import { useRef } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, useGSAP, MQ } from "@/lib/gsap";
import { MEMORY_PHOTOS } from "@/lib/constants";

const CAPTIONS = ["core memory", "so us", "golden hour", "happy place", "always smiling", "the best days", "us, always", "pure joy"];

export default function Memories() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.desktop, () => {
        const track = root.current!.querySelector<HTMLElement>(".mem-track")!;
        const dist = () => track.scrollWidth - innerWidth;
        gsap.to(track, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: ".mem-pin",
            pin: true,
            start: "top top",
            end: () => `+=${dist()}`,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        gsap.from(".mem-head > *", { y: 40, opacity: 0, stagger: 0.12, scrollTrigger: { trigger: ".mem-head", start: "top 80%" } });
      });
      mm.add(MQ.mobile, () => {
        const cards = gsap.utils.toArray<HTMLElement>(".mem-card");
        gsap.set(cards, { opacity: 0, y: 70, scale: 0.9 });
        ScrollTrigger.batch(cards, {
          start: "top 92%",
          once: true,
          onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, scale: 1, stagger: 0.12, duration: 0.9, ease: "back.out(1.4)" }),
        });
        gsap.from(".mem-head > *", { y: 30, opacity: 0, stagger: 0.12, scrollTrigger: { trigger: ".mem-head", start: "top 85%" } });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative py-20 md:py-0">
      <div className="mem-pin md:flex md:h-svh md:flex-col md:justify-center md:overflow-hidden">
        <div className="mem-head px-6 text-center md:px-[8vw] md:text-left">
          <p className="text-sm tracking-[0.35em] text-gold uppercase">Rewind</p>
          <h2 className="mt-3 font-serif text-5xl text-cream italic md:text-7xl">Little moments, big memories</h2>
        </div>
        <div className="mem-track mt-12 grid grid-cols-2 gap-x-4 gap-y-8 px-5 md:mt-14 md:flex md:w-max md:items-center md:gap-12 md:px-[8vw]">
          {MEMORY_PHOTOS.map((src, k) => (
            <figure
              key={src}
              className="mem-card self-start bg-cream p-2 pb-9 shadow-xl shadow-black/40 md:w-[min(260px,34svh)] md:p-3 md:pb-12"
              style={{ rotate: `${[-3, 2.5, -1.5, 3.5, -2.5, 1.5][k % 6]}deg`, marginTop: k % 2 ? 28 : 0 }}
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-blush">
                <Image src={src} alt="A memory" fill sizes="(min-width: 768px) 260px, 46vw" className="object-cover" />
              </div>
              <figcaption className="mt-2 text-center font-script text-xl text-wine md:text-2xl">{CAPTIONS[k % CAPTIONS.length]}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
