"use client";
import { useRef, useState } from "react";
import { Clapperboard } from "lucide-react";
import { gsap, Draggable, useGSAP, MQ, reduced } from "@/lib/gsap";
import { VIDEOS } from "@/lib/constants";
import Cinema from "./Cinema";

const STEP = 360 / VIDEOS.length;

/** A 3D ring of looping clips. Drag to spin (with momentum), tap one to watch it in the cinema. */
export default function Videos() {
  const root = useRef<HTMLElement>(null);
  const [cinema, setCinema] = useState<number | null>(null);

  useGSAP(
    () => {
      const ring = root.current!.querySelector<HTMLElement>(".vr-ring")!;
      const stage = root.current!.querySelector<HTMLElement>(".vr-stage")!;
      const cards = gsap.utils.toArray<HTMLElement>(".vr-card");
      const place = () => {
        const w = cards[0].offsetWidth;
        const radius = (w / 2 / Math.tan(Math.PI / VIDEOS.length)) * 1.18;
        ring.style.setProperty("--r", `${radius}px`);
      };
      place();
      window.addEventListener("resize", place);

      let spin: gsap.core.Tween | null = null;
      const resume = () => {
        spin?.kill();
        if (!reduced()) spin = gsap.to(ring, { rotationY: "-=360", duration: 36, ease: "none", repeat: -1 });
      };
      resume();

      const proxy = document.createElement("div");
      let from = 0;
      const follow = function (this: Draggable) {
        gsap.set(ring, { rotationY: from + this.x * 0.35 });
      };
      const [drag] = Draggable.create(proxy, {
        trigger: stage,
        type: "x",
        inertia: true,
        onPress() {
          spin?.pause();
          from = gsap.getProperty(ring, "rotationY") as number;
          gsap.set(proxy, { x: 0 });
          this.update();
        },
        onDrag: follow,
        onThrowUpdate: follow,
        onThrowComplete: resume,
        onRelease() {
          if (!this.isThrowing) resume();
        },
        onClick(e: PointerEvent) {
          const card = (e.target as Element).closest<HTMLElement>("[data-vid]");
          if (card) setCinema(Number(card.dataset.vid));
        },
      });

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".vr-head > *", { y: 40, opacity: 0, stagger: 0.12, scrollTrigger: { trigger: ".vr-head", start: "top 85%" } });
        gsap.from(".vr-stage", { scale: 0.5, rotationX: 40, opacity: 0, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: ".vr-stage", start: "top 85%" } });
        gsap.to(".vr-bulb", { opacity: 0.25, duration: 0.4, stagger: { each: 0.08, repeat: -1, yoyo: true } });
      });

      // Only play the clips while the ring is on screen.
      const vids = gsap.utils.toArray<HTMLVideoElement>(".vr-card video");
      const io = new IntersectionObserver(([e]) => vids.forEach((v) => (e.isIntersecting ? void v.play().catch(() => {}) : v.pause())), { threshold: 0.2 });
      io.observe(stage);

      return () => {
        window.removeEventListener("resize", place);
        drag.kill();
        io.disconnect();
      };
    },
    { scope: root },
  );

  return (
    <section id="videos" ref={root} className="relative overflow-hidden py-24">
      <div className="vr-head px-6 text-center">
        <p className="inline-flex items-center gap-2 text-sm tracking-[0.35em] text-gold uppercase">
          <Clapperboard className="size-4" /> Now showing
        </p>
        <h2 className="mt-3 font-serif text-5xl text-cream italic md:text-7xl">Moments in motion</h2>
        <p className="mx-auto mt-4 max-w-md text-blush/80">Drag to spin the reel. Tap a clip to watch it on the big screen.</p>
        <div aria-hidden className="mx-auto mt-6 flex w-fit gap-2">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className="vr-bulb size-2 rounded-full bg-gold shadow-[0_0_8px_#e9c08a]" />
          ))}
        </div>
      </div>

      <div className="vr-stage relative mx-auto mt-10 h-[min(70svh,560px)] cursor-grab touch-pan-y select-none active:cursor-grabbing" style={{ perspective: 1100 }}>
        <div className="vr-ring preserve-3d absolute top-1/2 left-1/2 size-0" style={{ rotate: "x -6deg" }}>
          {VIDEOS.map((v, i) => (
            <div
              key={v.src}
              data-vid={i}
              role="button"
              tabIndex={0}
              aria-label={`Watch clip ${i + 1}`}
              onKeyDown={(e) => e.key === "Enter" && setCinema(i)}
              style={{ transform: `translate(-50%, -50%) rotateY(${i * STEP}deg) translateZ(var(--r, 300px))` }}
              className="vr-card absolute top-0 left-0 aspect-[9/16] w-[44vw] max-w-[230px] overflow-hidden rounded-2xl border-2 border-gold/50 bg-plum shadow-[0_0_40px_rgba(242,167,184,0.25)]"
            >
              <video src={v.src} poster={v.poster} muted loop playsInline preload="metadata" className="pointer-events-none size-full object-cover" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-3 text-center font-script text-2xl text-cream">
                Scene {i + 1}
              </span>
            </div>
          ))}
        </div>
        <div aria-hidden className="absolute inset-x-[10%] bottom-0 h-16 rounded-[50%] bg-rose/15 blur-2xl" />
      </div>

      {cinema !== null && <Cinema index={cinema} onChange={setCinema} onClose={() => setCinema(null)} />}
    </section>
  );
}
