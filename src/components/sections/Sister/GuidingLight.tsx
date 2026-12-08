"use client";
import { useRef } from "react";
import Image from "next/image";
import { gsap, SplitText, useGSAP, MQ } from "@/lib/gsap";
import { NICK } from "@/lib/constants";

const PHOTO = "/images/19.jpg";

/**
 * Her photo sits in darkness; a soft light (a huge overlay with a transparent hole, moved by transform)
 * follows the cursor or tap, wanders on its own, and opens up fully as you scroll through.
 */
export default function GuidingLight() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const dark = el.querySelector<HTMLElement>(".gl-dark")!;
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        const xTo = gsap.quickTo(dark, "x", { duration: 0.6, ease: "power3.out" });
        const yTo = gsap.quickTo(dark, "y", { duration: 0.6, ease: "power3.out" });
        const moveTo = (cx: number, cy: number) => {
          xTo(cx - dark.offsetWidth / 2);
          yTo(cy - dark.offsetHeight / 2);
        };
        // Autopilot: drift in a lazy figure-eight until someone touches.
        const wander = { t: 0 };
        const auto = gsap.to(wander, {
          t: Math.PI * 2,
          duration: 9,
          repeat: -1,
          ease: "none",
          onUpdate: () => moveTo(el.offsetWidth * (0.5 + 0.28 * Math.sin(wander.t)), el.offsetHeight * (0.45 + 0.18 * Math.sin(wander.t * 2))),
        });
        let idle: ReturnType<typeof setTimeout>;
        const onPointer = (e: PointerEvent) => {
          auto.pause();
          const r = el.getBoundingClientRect();
          moveTo(e.clientX - r.left, e.clientY - r.top);
          clearTimeout(idle);
          idle = setTimeout(() => auto.play(), 2500);
        };
        el.addEventListener("pointermove", onPointer);
        el.addEventListener("pointerdown", onPointer);

        gsap.fromTo(dark, { scale: 0.8 }, { scale: 3, ease: "power1.in", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true, pin: false } });

        const split = SplitText.create(".gl-line", { type: "lines", mask: "lines" });
        gsap.from(split.lines, { yPercent: 100, opacity: 0, stagger: 0.15, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".gl-copy", start: "top 75%" } });
        return () => {
          clearTimeout(idle);
          el.removeEventListener("pointermove", onPointer);
          el.removeEventListener("pointerdown", onPointer);
          split.revert();
        };
      });
      mm.add(MQ.reduce, () => gsap.set(dark, { opacity: 0.4, x: -dark.offsetWidth / 2 + el.offsetWidth / 2, y: -dark.offsetHeight / 2 + el.offsetHeight / 2 }));
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-[110svh] overflow-hidden">
      <Image src={PHOTO} alt={`${NICK}, glowing under the fairy lights`} fill sizes="100vw" className="object-cover object-[50%_30%]" />
      <div
        aria-hidden
        className="gl-dark pointer-events-none absolute top-0 left-0 size-[240vmax]"
        style={{ background: "radial-gradient(circle at center, transparent 0, transparent 7vmax, rgba(18,7,15,0.55) 10vmax, rgba(18,7,15,0.97) 16vmax)" }}
      />
      <div className="gl-copy pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/70 to-transparent px-6 pt-32 pb-16 text-center md:pb-24">
        <p className="gl-line text-sm tracking-[0.35em] text-gold uppercase">My big sister · my second mother</p>
        <h2 className="gl-line mx-auto mt-3 max-w-3xl font-serif text-4xl text-cream italic md:text-7xl">
          You&apos;ve been my guiding light through the years.
        </h2>
        <p className="gl-line mt-4 text-sm tracking-[0.2em] text-blush/70 uppercase">Move your finger or cursor to find her</p>
      </div>
    </section>
  );
}
