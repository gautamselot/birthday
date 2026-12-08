"use client";
import { useEffect, useState } from "react";
import { ChevronsDown, Pause } from "lucide-react";
import { motion } from "motion/react";

const SPEED = 45; // px per second

/**
 * Slowly scrolls the page. Stops when the user scrolls themselves, pauses while
 * <html data-lock> is set (modals) or while an element with [data-autoscroll-stop]
 * fills the screen (e.g. the cake until the candles are blown).
 */
export default function AutoScroll() {
  const [on, setOn] = useState(true);

  useEffect(() => {
    if (!on) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const root = document.documentElement;
      const blocked = Array.from(document.querySelectorAll("[data-autoscroll-stop]")).some((el) => {
        const r = el.getBoundingClientRect();
        return (r.top <= 0 || r.bottom <= innerHeight) && r.bottom > innerHeight * 0.5;
      });
      if (!root.hasAttribute("data-lock") && !blocked) {
        acc += (SPEED * dt) / 1000;
        const px = Math.floor(acc);
        if (px) {
          window.scrollBy(0, px);
          acc -= px;
        }
      }
      if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) return setOn(false);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const off = () => setOn(false);
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].includes(e.key)) off();
    };
    window.addEventListener("wheel", off, { passive: true });
    window.addEventListener("touchmove", off, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", off);
      window.removeEventListener("touchmove", off);
      window.removeEventListener("keydown", onKey);
    };
  }, [on]);

  return (
    <motion.button
      type="button"
      onClick={() => setOn((v) => !v)}
      whileTap={{ scale: 0.9 }}
      aria-label={on ? "Stop auto-scroll" : "Start auto-scroll"}
      aria-pressed={on}
      className="pointer-events-auto grid size-12 place-items-center rounded-full border border-white/15 bg-plum/80 text-cream shadow-lg backdrop-blur-md"
    >
      {on ? <Pause className="size-5" /> : <ChevronsDown className="size-5" />}
    </motion.button>
  );
}
