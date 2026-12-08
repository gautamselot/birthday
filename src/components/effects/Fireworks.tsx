"use client";
import { useEffect, useRef } from "react";

const HUES = [340, 350, 30, 45, 280, 320];

/** Canvas fireworks that only run while visible. Renders nothing animated for reduced motion. */
export default function Fireworks({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    type P = { x: number; y: number; vx: number; vy: number; life: number; hue: number; rocket: boolean; ty: number };
    let parts: P[] = [];
    let raf = 0;
    let next = 0;

    const explode = (x: number, y: number) => {
      const hue = HUES[(Math.random() * HUES.length) | 0];
      const n = w < 600 ? 50 : 80;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const v = 1.5 + Math.random() * 3.5;
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, hue: hue + Math.random() * 20, rocket: false, ty: 0 });
      }
    };

    const frame = (now: number) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      if (now > next) {
        next = now + 550 + Math.random() * 700;
        parts.push({ x: w * (0.15 + Math.random() * 0.7), y: h, vx: (Math.random() - 0.5) * 1.5, vy: -(h / 70 + Math.random() * 3), life: 1, hue: 40, rocket: true, ty: h * (0.15 + Math.random() * 0.3) });
      }
      parts = parts.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.rocket) {
          p.vy *= 0.985;
          if (p.y <= p.ty || p.vy > -1) {
            explode(p.x, p.y);
            return false;
          }
        } else {
          p.vy += 0.05;
          p.vx *= 0.985;
          p.life -= 0.012;
        }
        ctx.fillStyle = `hsla(${p.hue} 85% 62% / ${p.life})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.rocket ? 2 : 1.8, 0, Math.PI * 2);
        ctx.fill();
        return p.life > 0;
      });
      raf = requestAnimationFrame(frame);
    };

    // Tap anywhere in the parent section (not on a button) to launch one there.
    const host = canvas.parentElement!;
    const onTap = (e: PointerEvent) => {
      if ((e.target as Element).closest("button, a")) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const ty = e.clientY - r.top;
      parts.push({ x, y: h, vx: 0, vy: -Math.max(6, (h - ty) / 38), life: 1, hue: 40, rocket: true, ty });
    };
    host.addEventListener("pointerdown", onTap);

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointerdown", onTap);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none size-full ${className}`} />;
}
