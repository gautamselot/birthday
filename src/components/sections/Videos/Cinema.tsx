"use client";
import { useLayoutEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { gsap, useGSAP, reduced } from "@/lib/gsap";
import { music } from "@/lib/audio";
import { lockScroll } from "@/lib/lock";
import { VIDEOS } from "@/lib/constants";

type Props = { index: number; onChange: (i: number) => void; onClose: () => void };

/** Full-screen "cinema": curtains part, the clip plays with sound, the music waits. */
export default function Cinema({ index, onChange, onClose }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useLayoutEffect(() => {
    const unlock = lockScroll();
    const release = music.hold();
    return () => {
      unlock();
      release();
    };
  }, []);

  useGSAP(
    () => {
      if (reduced()) return;
      gsap.from(root.current, { opacity: 0, duration: 0.3 });
      gsap
        .timeline({ delay: 0.3 })
        .to(".cin-left", { xPercent: -100, duration: 1.3, ease: "power3.inOut" })
        .to(".cin-right", { xPercent: 100, duration: 1.3, ease: "power3.inOut" }, "<")
        .from(".cin-screen", { scale: 0.85, opacity: 0, duration: 0.9, ease: "power2.out" }, "-=0.9");
    },
    { scope: root },
  );

  const n = VIDEOS.length;
  const v = VIDEOS[index];

  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label="Cinema" className="fixed inset-0 z-[70] flex items-center justify-center bg-black">
      <video
        key={v.src}
        ref={video}
        src={v.src}
        poster={v.poster}
        autoPlay
        playsInline
        controls
        onEnded={() => onChange((index + 1) % n)}
        className="cin-screen max-h-[86dvh] max-w-[94vw] rounded-xl shadow-[0_0_80px_rgba(242,167,184,0.35)]"
      />
      {!reduced() && (
        <>
          <div aria-hidden className="cin-left pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-[repeating-linear-gradient(90deg,#7a0f24_0_18px,#9b1730_18px_36px)] shadow-[inset_-30px_0_40px_rgba(0,0,0,0.5)]" />
          <div aria-hidden className="cin-right pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[repeating-linear-gradient(90deg,#9b1730_0_18px,#7a0f24_18px_36px)] shadow-[inset_30px_0_40px_rgba(0,0,0,0.5)]" />
        </>
      )}
      <button type="button" aria-label="Close cinema" onClick={onClose} className="safe-pt absolute top-0 right-4 grid size-12 place-items-center text-cream">
        <X className="size-7" />
      </button>
      <button type="button" aria-label="Previous clip" onClick={() => onChange((index - 1 + n) % n)} className="absolute left-2 grid size-11 place-items-center rounded-full bg-white/10 text-cream md:left-8">
        <ChevronLeft className="size-6" />
      </button>
      <button type="button" aria-label="Next clip" onClick={() => onChange((index + 1) % n)} className="absolute right-2 grid size-11 place-items-center rounded-full bg-white/10 text-cream md:right-8">
        <ChevronRight className="size-6" />
      </button>
      <p className="safe-pb absolute bottom-0 font-script text-2xl text-gold">Scene {index + 1} of {n}</p>
    </div>
  );
}
