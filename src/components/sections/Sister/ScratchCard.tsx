"use client";
import { useEffect, useRef, useState } from "react";
import { Ticket } from "lucide-react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { fireConfetti } from "@/components/effects/confetti";
import { FROM } from "@/lib/constants";

/** Scratch the gold foil to reveal a lifetime coupon. */
export default function ScratchCard() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".sc-head > *", { y: 40, opacity: 0, stagger: 0.12, scrollTrigger: { trigger: ".sc-head", start: "top 85%" } });
        gsap.from(".sc-card", { rotationX: 60, y: 80, opacity: 0, duration: 1.2, ease: "power3.out", transformPerspective: 900, scrollTrigger: { trigger: ".sc-card", start: "top 85%" } });
      });
    },
    { scope: root },
  );

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    const dpr = Math.min(devicePixelRatio, 2);
    const { width, height } = c.getBoundingClientRect();
    c.width = width * dpr;
    c.height = height * dpr;
    ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, width, height);
    g.addColorStop(0, "#b98b4e");
    g.addColorStop(0.5, "#f3d9a4");
    g.addColorStop(1, "#b98b4e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#5b1b3c";
    ctx.font = "600 22px serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ Scratch me ✨", width / 2, height / 2 + 8);
    ctx.globalCompositeOperation = "destination-out";

    let down = false;
    let moves = 0;
    let done = false;
    const at = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };
    const scratch = (e: PointerEvent) => {
      if (!down || done) return;
      const [x, y] = at(e);
      ctx.beginPath();
      ctx.arc(x, y, 24, 0, Math.PI * 2);
      ctx.fill();
      if (++moves % 12) return;
      // Sample every 16th pixel to estimate how much foil is gone.
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let clear = 0;
      let total = 0;
      for (let i = 3; i < data.length; i += 64) {
        total++;
        if (data[i] === 0) clear++;
      }
      if (clear / total > 0.5) {
        done = true;
        gsap.to(c, { opacity: 0, duration: 0.6, onComplete: () => c.remove() });
        setRevealed(true);
        fireConfetti({ x: 0.5, y: 0.5 }, 180);
      }
    };
    const onDown = (e: PointerEvent) => {
      down = true;
      try {
        c.setPointerCapture(e.pointerId); // keep scratching when the finger leaves the card
      } catch {}
      scratch(e);
    };
    const onUp = () => (down = false);
    c.addEventListener("pointerdown", onDown);
    c.addEventListener("pointermove", scratch);
    c.addEventListener("pointerup", onUp);
    c.addEventListener("pointercancel", onUp);
    return () => {
      c.removeEventListener("pointerdown", onDown);
      c.removeEventListener("pointermove", scratch);
      c.removeEventListener("pointerup", onUp);
      c.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <section ref={root} className="relative px-6 py-24 text-center">
      <div className="sc-head">
        <p className="text-sm tracking-[0.35em] text-gold uppercase">A gift from me</p>
        <h2 className="mt-3 font-serif text-4xl text-cream italic md:text-6xl">Scratch to reveal</h2>
      </div>
      <div className="sc-card relative mx-auto mt-10 aspect-[1.6] w-full max-w-md overflow-hidden rounded-3xl shadow-2xl shadow-black/60">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-wine/40 bg-cream p-6 text-wine">
          <Ticket className="size-8 text-rose" />
          <p className="text-xs font-semibold tracking-[0.3em] uppercase">Lifetime coupon</p>
          <p className="font-serif text-xl leading-snug italic md:text-2xl">One little brother, on call 24/7, for anything you need. Forever.</p>
          <p className="text-[10px] tracking-[0.2em] text-wine/60 uppercase">No expiry · Non-transferable · {FROM}</p>
        </div>
        <canvas ref={canvas} aria-label="Scratch card: drag to scratch" className="absolute inset-0 size-full cursor-crosshair touch-none" />
      </div>
      <p className="mt-6 h-6 text-blush/80">{revealed ? "Redeemable any time. Yes, even at 3 a.m." : "Rub the gold with your finger"}</p>
    </section>
  );
}
