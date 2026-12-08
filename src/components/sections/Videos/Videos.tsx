"use client";
import { useEffect, useRef, useState } from "react";
import { Gift, Volume2, VolumeX } from "lucide-react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { music } from "@/lib/audio";
import { SPECIAL_VIDEO, VIDEOS } from "@/lib/constants";

export default function Videos() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".vid-head > *", { y: 30, opacity: 0, stagger: 0.12, scrollTrigger: { trigger: ".vid-head", start: "top 85%" } });
        gsap.from(".vid-special", { y: 60, opacity: 0, scale: 0.95, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".vid-special", start: "top 85%" } });
        gsap.from(".vid-reel", {
          y: 80,
          opacity: 0,
          rotation: (k) => (k % 2 ? 4 : -4),
          stagger: 0.1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: ".vid-row", start: "top 85%" },
        });
        gsap.fromTo(".vid-shine", { xPercent: -120 }, { xPercent: 220, duration: 2.4, repeat: -1, repeatDelay: 1.2, ease: "power2.inOut" });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative px-5 py-24 md:px-[8vw]">
      <div className="vid-head text-center md:text-left">
        <p className="text-sm tracking-[0.35em] text-gold uppercase">Press play</p>
        <h2 className="mt-3 font-serif text-5xl text-cream italic md:text-7xl">Moments in motion</h2>
      </div>

      {/* Reserved spot for the special video. Set SPECIAL_VIDEO in lib/constants.ts. */}
      <div className="vid-special relative mx-auto mt-12 aspect-[9/16] max-h-[78svh] overflow-hidden rounded-3xl border border-gold/30 bg-gradient-to-br from-wine to-plum shadow-2xl shadow-black/50 md:aspect-video md:max-h-none md:w-full">
        {SPECIAL_VIDEO ? (
          <SpecialVideo {...SPECIAL_VIDEO} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center px-8 text-center">
            <div className="vid-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <Gift className="size-12 text-gold" />
            <p className="mt-5 font-script text-4xl text-cream md:text-5xl">Something special</p>
            <p className="mt-2 text-sm tracking-[0.3em] text-blush/70 uppercase">is on its way</p>
          </div>
        )}
      </div>

      <div className="vid-row no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-5 md:gap-6 md:overflow-visible md:px-0">
        {VIDEOS.map((v) => (
          <Reel key={v.src} {...v} />
        ))}
      </div>
    </section>
  );
}

/** Muted looping clip that plays only while on screen. Tap for sound (pauses the music). */
function Reel({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const release = useRef<(() => void) | null>(null);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    const v = ref.current!;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) void v.play().catch(() => {});
      else {
        v.pause();
        v.muted = true;
        setSound(false);
        release.current?.();
        release.current = null;
      }
    }, { threshold: 0.4 });
    io.observe(v);
    return () => {
      io.disconnect();
      release.current?.();
    };
  }, []);

  const toggle = () => {
    const v = ref.current!;
    v.muted = !v.muted;
    setSound(!v.muted);
    if (!v.muted) release.current = music.hold();
    else {
      release.current?.();
      release.current = null;
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={sound ? "Mute this video" : "Play this video with sound"}
      className="vid-reel relative aspect-[9/16] w-[62vw] shrink-0 snap-center overflow-hidden rounded-2xl border border-white/10 bg-plum shadow-xl shadow-black/40 md:w-auto"
    >
      <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" className="size-full object-cover" />
      <span className="absolute right-3 bottom-3 grid size-9 place-items-center rounded-full bg-black/45 text-cream backdrop-blur">
        {sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
      </span>
    </button>
  );
}

function SpecialVideo({ src, poster }: { src: string; poster: string }) {
  const release = useRef<(() => void) | null>(null);
  const free = () => {
    release.current?.();
    release.current = null;
  };
  useEffect(() => free, []);
  return (
    <video
      src={src}
      poster={poster}
      controls
      playsInline
      preload="metadata"
      className="size-full bg-black object-contain"
      onPlay={() => {
        free();
        release.current = music.hold();
      }}
      onPause={free}
      onEnded={free}
    />
  );
}
