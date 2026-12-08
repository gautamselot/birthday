"use client";
import { useLayoutEffect, useRef } from "react";
import { Heart } from "lucide-react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { music } from "@/lib/audio";
import { lockScroll } from "@/lib/lock";
import { enterFullscreen } from "@/lib/fullscreen";
import { NICK } from "@/lib/constants";

type Props = { onStart: () => void; onDone: () => void };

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
        gsap.from(".env-in", { y: 30, opacity: 0, duration: 1.1, stagger: 0.15, ease: "power3.out" });
        gsap.to(".env-body", { y: -8, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
        gsap.to(".env-seal", { scale: 1.08, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: -1 });
        gsap.utils.toArray<HTMLElement>(".env-star").forEach((s) =>
          gsap.to(s, {
            opacity: gsap.utils.random(0.15, 1),
            duration: gsap.utils.random(0.8, 2.4),
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
        );
      });
    },
    { scope: root },
  );

  // eslint-disable-next-line react-hooks/refs -- contextSafe only wraps the handler; refs are read on click, not during render
  const open = contextSafe(() => {
    if (opening.current) return;
    opening.current = true;
    enterFullscreen(); // hides the address bar where the browser allows it (needs this tap)
    music.start(); // inside the tap: allowed on iOS
    onStart();
    const reduce = matchMedia(MQ.reduce).matches;
    if (reduce) {
      gsap.to(root.current, { opacity: 0, duration: 0.6, onComplete: onDone });
      return;
    }
    gsap.killTweensOf([".env-body", ".env-seal"]);
    gsap
      .timeline({ onComplete: onDone })
      .to(".env-seal", { scale: 0, rotation: 90, opacity: 0, duration: 0.35, ease: "back.in(2)" })
      .to(".env-hint", { opacity: 0, y: 10, duration: 0.3 }, "<")
      .to(".env-flap", { rotationX: 180, duration: 0.7, ease: "power2.inOut" })
      .set(".env-flap", { zIndex: 1 }, "-=0.35")
      .to(".env-letter", { yPercent: -62, duration: 0.8, ease: "power3.out" })
      .to(".env-body", { y: "70svh", duration: 0.8, ease: "power2.in" }, "+=0.15")
      .to(".env-letter-wrap", { y: "-70svh", duration: 0.8, ease: "power2.in" }, "<")
      .to(".env-title", { opacity: 0, y: -30, duration: 0.5 }, "<")
      .to(root.current, { opacity: 0, duration: 0.6, ease: "power1.out" }, "-=0.3");
  });

  return (
    <div
      ref={root}
      className="safe-pt safe-pb fixed inset-0 z-50 flex h-svh flex-col items-center justify-center overflow-hidden bg-ink"
      style={{ background: "radial-gradient(80% 60% at 50% 45%, #4a1638 0%, #12070f 70%)" }}
    >
      {STARS.map(([x, y, s], i) => (
        <span
          key={i}
          className="env-star absolute rounded-full bg-cream"
          style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, opacity: 0.5 }}
        />
      ))}

      <div className="env-title env-in mb-10 text-center md:mb-14">
        <p className="text-sm tracking-[0.35em] text-rose uppercase">A little something for</p>
        <h1 className="glow mt-2 font-script text-6xl text-cream md:text-8xl">{NICK}</h1>
      </div>

      <div className="env-in relative" style={{ perspective: 1200 }}>
        <div className="env-letter-wrap relative">
          <div className="env-body relative aspect-[1.45] w-[min(84vw,440px)]">
            {/* back */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-[#b86a78] to-[#8e3f5a] shadow-2xl shadow-black/60" />
            {/* letter inside */}
            <div className="env-letter absolute inset-x-[7%] top-[6%] bottom-[6%] z-[2] flex flex-col items-center justify-center rounded-md bg-cream text-center text-wine shadow-md">
              <p className="font-script text-4xl md:text-5xl">Happy Birthday</p>
              <Heart className="mt-2 size-5 fill-rose text-rose" />
            </div>
            {/* front pocket */}
            <div
              className="absolute inset-0 z-[3] rounded-xl bg-gradient-to-t from-[#a14d68] to-[#c27a87]"
              style={{ clipPath: "polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)" }}
            />
            {/* flap */}
            <div
              className="env-flap absolute inset-x-0 top-0 z-[4] h-[58%] origin-top bg-gradient-to-b from-[#d48f9b] to-[#b4627a]"
              style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
            />
            {/* wax seal */}
            <button
              type="button"
              onClick={open}
              aria-label="Open the envelope"
              className="env-seal absolute top-[58%] left-1/2 z-[5] grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-[#e04a6c] to-[#8a1538] shadow-[0_6px_20px_rgba(0,0,0,0.45)] ring-4 ring-[#b3224a]/50 outline-none focus-visible:ring-cream md:size-24"
            >
              <Heart className="size-9 fill-cream/90 text-cream/90 md:size-11" />
            </button>
          </div>
        </div>
      </div>

      <p className="env-hint env-in mt-12 text-sm tracking-widest text-blush/80 uppercase">
        Tap the seal to open · sound on 🔊
      </p>
    </div>
  );
}

// Fixed star field (deterministic, so server and client markup match).
const STARS: [number, number, number][] = Array.from({ length: 36 }, (_, i) => [
  (i * 37.7) % 100,
  (i * 61.3 + 7) % 100,
  1 + (i % 3),
]);
