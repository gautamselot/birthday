"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { NICK, WALL_CAPTIONS, WALL_PHOTOS } from "@/lib/constants";
import Lightbox from "@/components/ui/Lightbox";
import SwipeDeck from "./SwipeDeck";

const DESKTOP = "(min-width: 768px)";
const subscribe = (cb: () => void) => {
  const m = matchMedia(DESKTOP);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

export default function HerPhotos() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const COLS = useSyncExternalStore(subscribe, () => (matchMedia(DESKTOP).matches ? 5 : 3), () => 3);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".hp2-head > *", { y: 40, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: ".hp2-head", start: "top 85%" } });
        gsap.from(".deck-wrap", { y: 80, rotation: -6, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: ".deck-wrap", start: "top 85%" } });
        gsap.from(".wall-head > *", { y: 40, opacity: 0, stagger: 0.12, scrollTrigger: { trigger: ".wall-head", start: "top 85%" } });
        // Columns drift at different speeds: the middle one against the others.
        gsap.utils.toArray<HTMLElement>(".wall-col").forEach((col, k) => {
          gsap.fromTo(
            col,
            { yPercent: k % 2 ? -12 : 6 },
            { yPercent: k % 2 ? 6 : -10, ease: "none", scrollTrigger: { trigger: ".wall", start: "top bottom", end: "bottom top", scrub: true } },
          );
        });
        gsap.utils.toArray<HTMLElement>(".wall-item").forEach((el) => {
          gsap.from(el, { scale: 0.7, opacity: 0, rotation: gsap.utils.random(-12, 12), duration: 0.8, ease: "back.out(1.6)", scrollTrigger: { trigger: el, start: "top 95%" } });
        });
      });
    },
    { scope: root, dependencies: [COLS], revertOnUpdate: true },
  );

  const cols = Array.from({ length: COLS }, (_, c) => WALL_PHOTOS.map((src, i) => ({ src, i })).filter(({ i }) => i % COLS === c));

  return (
    <section id="her" ref={root} className="relative overflow-hidden py-24">
      <div className="hp2-head px-6 text-center">
        <p className="text-sm tracking-[0.35em] text-gold uppercase">Starring</p>
        <h2 className="mt-3 font-serif text-5xl text-wine italic md:text-7xl">{NICK}, in frames</h2>
      </div>

      <div className="deck-wrap mt-12">
        <SwipeDeck />
      </div>

      <div className="wall-head mt-28 px-6 text-center">
        <p className="text-sm tracking-[0.35em] text-gold uppercase">Didi &amp; me</p>
        <h2 className="mt-3 font-serif text-5xl text-wine italic md:text-7xl">Little moments, big memories</h2>
        <p className="mx-auto mt-4 max-w-md text-mauve">Her and me, through the years. The fights, the trips, the laughs, and all the silly days in between.</p>
      </div>

      <div className="wall mx-auto mt-14 grid max-w-7xl grid-cols-3 gap-2.5 px-2.5 md:grid-cols-5 md:gap-5 md:px-10">
        {cols.map((col, c) => (
          <div key={c} className="wall-col flex flex-col gap-2.5 md:gap-6">
            {col.map(({ src, i }) => (
              <button
                key={src}
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`Open memory ${i + 1}`}
                className="wall-item group block bg-cream p-1 pb-0 shadow-lg shadow-wine/15 md:p-2 md:pb-0"
              >
                <span className="relative block aspect-[3/4] overflow-hidden bg-plum">
                  <Image src={src} alt={`Didi and me: ${WALL_CAPTIONS[i % WALL_CAPTIONS.length]}`} fill sizes="(min-width: 768px) 19vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                </span>
                <span className="block truncate py-1 text-center font-script text-sm text-wine md:py-2 md:text-xl">{WALL_CAPTIONS[i % WALL_CAPTIONS.length]}</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      {open !== null && <Lightbox photos={WALL_PHOTOS} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
