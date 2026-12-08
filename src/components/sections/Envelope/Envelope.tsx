"use client";
import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { Heart } from "lucide-react";
import { gsap, SplitText, useGSAP, MQ } from "@/lib/gsap";
import { music } from "@/lib/audio";
import { lockScroll } from "@/lib/lock";
import { enterFullscreen } from "@/lib/fullscreen";
import { NAME, NICK, SOLO_PHOTOS } from "@/lib/constants";
import { burst } from "@/components/effects/burst";

type Props = { onStart: () => void; onDone: () => void };

// Photos floating around the envelope (desktop shows all four, phones the first two).
const FLOATERS = [
  { src: SOLO_PHOTOS[3], cls: "left-[3%] top-[2%] w-[21vw] md:left-[8%] md:top-[14%] md:w-40", rot: -10 },
  { src: SOLO_PHOTOS[5], cls: "right-[3%] top-[3%] w-[21vw] md:right-[9%] md:top-[10%] md:w-44", rot: 9 },
  { src: SOLO_PHOTOS[9], cls: "hidden md:block left-[12%] bottom-[10%] w-36", rot: 7 },
  { src: SOLO_PHOTOS[14], cls: "hidden md:block right-[11%] bottom-[12%] w-40", rot: -8 },
];

export default function Envelope({ onStart, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const opening = useRef(false);

  // Lock the page behind the envelope; always start at the top.
  useLayoutEffect(() => {
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    return lockScroll();
  }, []);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const split = SplitText.create(".env-kicker", { type: "chars" });
        gsap
          .timeline()
          .from(".env-aurora", { opacity: 0, scale: 0.6, duration: 2, stagger: 0.2, ease: "power2.out" })
          .from(split.chars, { opacity: 0, y: 12, stagger: 0.03, duration: 0.5, ease: "power2.out" }, 0.3)
          .from(".env-name", { opacity: 0, scale: 0.7, y: 20, duration: 1.2, ease: "elastic.out(1, 0.6)" }, 0.8)
          .from(".env-date", { opacity: 0, y: -10, duration: 0.6 }, 1)
          .from(".env-body", { y: 140, rotation: -8, opacity: 0, duration: 1.3, ease: "back.out(1.4)" }, 0.9)
          .from(".env-floater", { opacity: 0, scale: 0.5, duration: 1.2, stagger: 0.15, ease: "back.out(1.6)" }, 1.2)
          .from(".env-hint", { opacity: 0, y: 10, duration: 0.6 }, 1.8);

        // Ambient life.
        gsap.utils.toArray<HTMLElement>(".env-aurora").forEach((a, k) =>
          gsap.to(a, { x: k % 2 ? -60 : 70, y: k % 2 ? 50 : -40, scale: 1.25, duration: 7 + k * 2, yoyo: true, repeat: -1, ease: "sine.inOut" }),
        );
        gsap.to(".env-body", { y: -10, rotation: 1.2, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.2 });
        gsap.to(".env-seal", { scale: 1.08, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: -1 });
        gsap.fromTo(".env-ring", { scale: 1, opacity: 0.7 }, { scale: 2.4, opacity: 0, duration: 1.8, stagger: 0.9, repeat: -1, ease: "power1.out" });
        gsap.utils.toArray<HTMLElement>(".env-floater").forEach((f, k) =>
          gsap.to(f, { y: k % 2 ? 14 : -14, rotation: k % 2 ? 4 : -4, duration: 3 + k * 0.6, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 2.4 }),
        );
        gsap.utils.toArray<HTMLElement>(".env-star").forEach((s) =>
          gsap.to(s, { opacity: gsap.utils.random(0.1, 1), scale: gsap.utils.random(0.6, 1.6), duration: gsap.utils.random(0.8, 2.4), repeat: -1, yoyo: true, ease: "sine.inOut" }),
        );
        gsap.utils.toArray<HTMLElement>(".env-petal").forEach((p) =>
          gsap.fromTo(
            p,
            { x: () => gsap.utils.random(0, innerWidth), y: -40, rotation: () => gsap.utils.random(0, 360), opacity: 0.9 },
            {
              y: () => innerHeight + 40,
              x: () => `+=${gsap.utils.random(-120, 120)}`,
              rotation: () => `+=${gsap.utils.random(180, 540)}`,
              duration: () => gsap.utils.random(7, 13),
              delay: gsap.utils.random(0, 8),
              repeat: -1,
              repeatRefresh: true,
              ease: "none",
            },
          ),
        );
        gsap.to(".env-glint", { rotation: 360, duration: 8, repeat: -1, ease: "none" });
        return () => split.revert();
      });
    },
    { scope: root },
  );

  // eslint-disable-next-line react-hooks/refs -- contextSafe only wraps the handler; refs are read on tap, not during render
  const open = contextSafe(() => {
    if (opening.current) return;
    opening.current = true;
    enterFullscreen(); // hides the address bar where the browser allows it (needs this tap)
    music.start(); // inside the tap: allowed on iOS
    onStart();
    if (matchMedia(MQ.reduce).matches) {
      gsap.to(root.current, { opacity: 0, duration: 0.6, onComplete: onDone });
      return;
    }
    const seal = root.current!.querySelector(".env-seal")!.getBoundingClientRect();
    burst(seal.left + seal.width / 2, seal.top + seal.height / 2, { count: 24 });
    gsap.killTweensOf([".env-body", ".env-seal", ".env-ring"]);
    gsap
      .timeline({ onComplete: onDone })
      .to(".env-seal, .env-ring, .env-glint", { scale: 0, rotation: 120, opacity: 0, duration: 0.35, ease: "back.in(2)" })
      .to(".env-hint", { opacity: 0, y: 10, duration: 0.3 }, "<")
      .to(".env-body", { rotation: 0, y: 0, duration: 0.3 }, "<")
      .to(".env-flap", { rotationX: 180, duration: 0.7, ease: "power2.inOut" })
      .set(".env-flap", { zIndex: 1 }, "-=0.35")
      .to(".env-letter", { yPercent: -70, duration: 0.8, ease: "power3.out" })
      .to(".env-floater", { opacity: 0, scale: 0.6, y: -40, duration: 0.6, stagger: 0.05 }, "<")
      .to(".env-title", { opacity: 0, y: -30, duration: 0.5 }, "<")
      .to(".env-pocket", { y: "80svh", opacity: 0, duration: 0.8, ease: "power2.in" }, "+=0.2")
      // The letter flies at the camera and the light washes in.
      .to(".env-letter", { scale: 7, opacity: 0, duration: 1, ease: "power2.in" }, "<0.1")
      .to(".env-flash", { opacity: 0.85, duration: 0.5, ease: "power1.in" }, "<0.4")
      .to(root.current, { opacity: 0, duration: 0.7, ease: "power1.out" });
  });

  return (
    <div
      ref={root}
      className="safe-pt safe-pb fixed inset-0 z-50 flex h-dvh flex-col items-center justify-center overflow-hidden bg-ink"
    >
      {/* Aurora light */}
      <div aria-hidden className="env-aurora absolute -top-[20%] -left-[25%] size-[80vmax] rounded-full bg-[radial-gradient(circle,rgba(122,31,85,0.6),transparent_65%)]" />
      <div aria-hidden className="env-aurora absolute -right-[30%] -bottom-[25%] size-[75vmax] rounded-full bg-[radial-gradient(circle,rgba(181,101,74,0.38),transparent_65%)]" />
      <div aria-hidden className="env-aurora absolute top-[30%] left-[20%] size-[45vmax] rounded-full bg-[radial-gradient(circle,rgba(75,42,122,0.45),transparent_65%)]" />

      {STARS.map(([x, y, s], i) => (
        <span key={i} aria-hidden className="env-star absolute rounded-full bg-cream" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, opacity: 0.5 }} />
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <svg key={i} aria-hidden viewBox="0 0 20 24" className="env-petal pointer-events-none absolute top-0 left-0 w-4 md:w-5" style={{ opacity: 0 }}>
          <path d="M10 0C16 6 20 12 16 19C13 24 7 24 4 19C0 12 4 6 10 0Z" fill={i % 3 ? "#f2a7b8" : "#e07a9b"} opacity="0.85" />
        </svg>
      ))}

      {FLOATERS.map((f) => (
        <div key={f.src} aria-hidden className={`env-floater absolute opacity-60 md:opacity-80 ${f.cls}`}>
          <div className="bg-cream p-1.5 pb-5 shadow-2xl shadow-black/60" style={{ rotate: `${f.rot}deg` }}>
            <div className="relative aspect-[3/4]">
              <Image src={f.src} alt="" fill sizes="(min-width: 768px) 176px, 96px" className="object-cover" />
            </div>
          </div>
        </div>
      ))}

      <div className="env-title relative z-10 mb-10 text-center md:mb-12">
        <p className="env-date text-[11px] tracking-[0.5em] text-gold/80">09 · 12 · 2026</p>
        <p className="env-kicker mt-4 text-sm tracking-[0.35em] text-rose uppercase">A little something for</p>
        <h1 className="env-name glow mt-1 font-script text-7xl leading-tight text-cream md:text-9xl">{NICK}</h1>
      </div>

      <div className="relative z-10" style={{ perspective: 1200 }}>
        <div className="env-body relative aspect-[1.45] w-[min(84vw,460px)]">
          <div className="env-pocket absolute inset-0">
            {/* back */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-[#b86a78] to-[#8e3f5a] shadow-[0_30px_60px_rgba(0,0,0,0.6)]" />
          </div>
          {/* letter inside */}
          <div className="env-letter absolute inset-x-[7%] top-[6%] bottom-[6%] z-[2] flex flex-col items-center justify-center rounded-md bg-cream text-center text-wine shadow-md">
            <p className="font-script text-4xl md:text-5xl">Happy Birthday</p>
            <p className="font-serif text-lg italic">{NAME}</p>
            <Heart className="mt-1 size-5 fill-rose text-rose" />
          </div>
          <div className="env-pocket absolute inset-0 z-[3]">
            {/* front pocket */}
            <div
              className="absolute inset-0 rounded-xl bg-gradient-to-t from-[#a14d68] to-[#c27a87]"
              style={{ clipPath: "polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)" }}
            />
            <div className="absolute inset-[5%] rounded-lg border border-gold/40" style={{ clipPath: "polygon(0 0, 50% 49%, 100% 0, 100% 100%, 0 100%)" }} />
            {/* address and stamp */}
            <p className="absolute bottom-[9%] left-[8%] font-script text-xl text-cream/90 md:text-2xl">
              To, my {NICK} <span className="text-gold">♥</span>
            </p>
            <div className="absolute right-[6%] bottom-[8%] grid h-[30%] w-[19%] place-items-center rounded-[3px] border-2 border-dashed border-cream/70 bg-wine/80 text-center leading-none text-cream">
              <span className="text-[10px] tracking-widest md:text-xs">09</span>
              <Heart className="size-3.5 fill-rose text-rose md:size-4" />
              <span className="text-[9px] tracking-widest md:text-[10px]">DEC</span>
            </div>
          </div>
          {/* flap */}
          <div
            className="env-flap absolute inset-x-0 top-0 z-[4] h-[58%] origin-top bg-gradient-to-b from-[#d48f9b] to-[#b4627a]"
            style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
          />
          {/* wax seal */}
          <div className="absolute top-[58%] left-1/2 z-[5] -translate-x-1/2 -translate-y-1/2">
            <span aria-hidden className="env-ring absolute inset-0 rounded-full border-2 border-rose" />
            <span aria-hidden className="env-ring absolute inset-0 rounded-full border-2 border-gold" />
            <span aria-hidden className="env-glint absolute -inset-4">
              {[0, 90, 180, 270].map((d) => (
                <span key={d} className="absolute top-1/2 left-1/2 text-xs text-gold" style={{ transform: `rotate(${d}deg) translateY(-52px)` }}>
                  ✦
                </span>
              ))}
            </span>
            <button
              type="button"
              onClick={open}
              aria-label="Open the envelope"
              className="env-seal relative grid size-20 place-items-center rounded-full bg-gradient-to-br from-[#e04a6c] to-[#8a1538] shadow-[0_6px_20px_rgba(0,0,0,0.45)] ring-4 ring-[#b3224a]/50 outline-none focus-visible:ring-cream md:size-24"
            >
              <Heart className="size-9 fill-cream/90 text-cream/90 md:size-11" />
            </button>
          </div>
        </div>
      </div>

      <p className="env-hint relative z-10 mt-12 text-sm tracking-widest text-blush/80 uppercase">Tap the seal · sound on 🔊</p>

      <div aria-hidden className="env-flash pointer-events-none absolute inset-0 z-20 bg-cream opacity-0" />
    </div>
  );
}

// Fixed star field (deterministic, so server and client markup match).
const STARS: [number, number, number][] = Array.from({ length: 44 }, (_, i) => [(i * 37.7) % 100, (i * 61.3 + 7) % 100, 1 + (i % 3)]);
