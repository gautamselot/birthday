"use client";
import { useRef, useState } from "react";
import { gsap, Draggable, useGSAP, MQ } from "@/lib/gsap";
import { NICK } from "@/lib/constants";
import { burst } from "@/components/effects/burst";

const MOODS = [
  { at: 0, face: "😤", text: "We fight…" },
  { at: 0.25, face: "😒", text: "…a LOT…" },
  { at: 0.5, face: "🙄", text: "…over literally everything…" },
  { at: 0.75, face: "🙂", text: "…but…" },
  { at: 0.97, face: "🥰", text: "…we can't live without each other." },
];

/** Drag the knob from "fights" to "love". */
export default function FightMeter() {
  const root = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  const done = useRef(false);

  useGSAP(
    () => {
      const track = root.current!.querySelector<HTMLElement>(".fm-track")!;
      const knob = root.current!.querySelector<HTMLElement>(".fm-knob")!;
      const fill = root.current!.querySelector<HTMLElement>(".fm-fill")!;
      const max = () => track.offsetWidth - knob.offsetWidth;
      const sync = (x: number) => {
        const v = Math.min(1, Math.max(0, x / max()));
        gsap.set(fill, { scaleX: v });
        setP(v);
        if (v > 0.97 && !done.current) {
          done.current = true;
          const r = knob.getBoundingClientRect();
          burst(r.left + r.width / 2, r.top, { count: 30 });
          gsap.fromTo(".fm-love", { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: "elastic.out(1, 0.5)" });
        }
      };
      const [d] = Draggable.create(knob, {
        type: "x",
        bounds: track,
        inertia: true,
        onDrag() {
          sync(this.x);
        },
        onThrowUpdate() {
          sync(this.x);
        },
      });
      // Nudge to show it can be dragged.
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".fm-head > *", { y: 40, opacity: 0, stagger: 0.12, scrollTrigger: { trigger: ".fm-head", start: "top 85%" } });
        gsap.to(knob, {
          x: 26,
          duration: 0.5,
          yoyo: true,
          repeat: 3,
          ease: "power1.inOut",
          scrollTrigger: { trigger: track, start: "top 80%" },
          onUpdate: () => d.update(),
          onComplete: () => d.update(),
        });
        gsap.to(".fm-face", { rotation: 8, duration: 0.25, yoyo: true, repeat: -1, ease: "sine.inOut" });
      });
      return () => d.kill();
    },
    { scope: root },
  );

  const mood = [...MOODS].reverse().find((m) => p >= m.at)!;

  return (
    <section ref={root} className="relative px-6 py-24 text-center">
      <div className="fm-head">
        <p className="text-sm tracking-[0.35em] text-gold uppercase">Siblings, honestly</p>
        <h2 className="mt-3 font-serif text-4xl text-cream italic md:text-6xl">Slide it to the truth</h2>
      </div>
      <div className="fm-face mx-auto mt-10 text-7xl md:text-8xl" aria-hidden>
        {mood.face}
      </div>
      <p className="mt-4 h-16 font-serif text-2xl text-blush italic md:text-3xl" aria-live="polite">
        {mood.text}
      </p>
      <div className="fm-track relative mx-auto mt-6 h-16 w-full max-w-xl rounded-full border border-white/10 bg-plum/80 p-1.5 shadow-inner">
        <div className="fm-fill absolute inset-1.5 origin-left scale-x-0 rounded-full bg-gradient-to-r from-[#7a4b8c] via-rose to-gold opacity-70" />
        <div
          role="slider"
          aria-label="From fights to love"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(p * 100)}
          tabIndex={0}
          className="fm-knob relative z-10 grid size-[52px] cursor-grab touch-none place-items-center rounded-full bg-cream text-2xl shadow-lg active:cursor-grabbing"
        >
          🥊
        </div>
      </div>
      <div className="mx-auto mt-3 flex max-w-xl justify-between text-xs tracking-[0.2em] text-blush/60 uppercase">
        <span>Fights</span>
        <span>Love</span>
      </div>
      <p className="fm-love mt-10 font-script text-5xl text-rose opacity-0 md:text-6xl">I really love you, {NICK} ❤️</p>
    </section>
  );
}
