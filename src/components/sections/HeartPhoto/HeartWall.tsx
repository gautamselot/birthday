"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { HEART_PHOTOS } from "@/lib/constants";
import { heartPoints } from "./heartPoints";
import Lightbox from "@/components/ui/Lightbox";
import { lockScroll } from "@/lib/lock";

// Each heart photo appears twice so the heart has enough cells to read as a heart.
const CELLS = HEART_PHOTOS.length * 2;
const photoFor = (k: number) => (k * 11) % HEART_PHOTOS.length; // spreads repeats apart

function layout() {
  return heartPoints(CELLS, Math.min(innerWidth * 0.94, 760), Math.min(innerHeight * 0.72, 700));
}

/** Full-screen overlay: every photo flies in to form a heart. Hover (desktop) or tap to view. */
export default function HeartWall({ onClose }: { onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [{ pts, size }, setLayout] = useState(layout);
  const [open, setOpen] = useState<number | null>(null);
  const closing = useRef(false);

  useLayoutEffect(() => {
    const unlock = lockScroll();
    const onResize = () => setLayout(layout());
    window.addEventListener("resize", onResize);
    return () => {
      unlock();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const { contextSafe } = useGSAP(
    () => {
      const cells = gsap.utils.toArray<HTMLElement>(".hw-cell");
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(root.current, { opacity: 0, duration: 0.4 });
        gsap.from(".hw-title", { y: -20, opacity: 0, duration: 0.8, delay: 0.3 });
        gsap.fromTo(
          cells,
          {
            x: () => gsap.utils.random(-innerWidth, innerWidth),
            y: () => gsap.utils.random(-innerHeight, innerHeight),
            rotation: () => gsap.utils.random(-180, 180),
            scale: 0.2,
            opacity: 0,
          },
          {
            x: (k) => pts[k].x,
            y: (k) => pts[k].y,
            rotation: () => gsap.utils.random(-8, 8),
            scale: 1,
            opacity: 1,
            duration: 1.3,
            ease: "expo.out",
            stagger: { each: 0.014, from: "random" },
          },
        );
        gsap.to(".hw-heart", { scale: 1.03, duration: 0.6, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 2.6 });
      });
      mm.add(MQ.reduce, () => {
        cells.forEach((c, k) => gsap.set(c, { x: pts[k].x, y: pts[k].y }));
        gsap.from(root.current, { opacity: 0, duration: 0.4 });
      });
    },
    { scope: root, dependencies: [] },
  );

  // Re-flow after a resize without replaying the intro.
  const firstLayout = useRef(pts);
  useEffect(() => {
    if (pts === firstLayout.current) return;
    gsap.utils.toArray<HTMLElement>(".hw-cell", root.current).forEach((c, k) => gsap.to(c, { x: pts[k].x, y: pts[k].y, duration: 0.5, overwrite: "auto" }));
  }, [pts]);

  // eslint-disable-next-line react-hooks/refs -- contextSafe only wraps the handler; refs are read on click, not during render
  const close = contextSafe(() => {
    if (closing.current) return;
    closing.current = true;
    if (matchMedia(MQ.reduce).matches) return onClose();
    gsap.to(".hw-cell", {
      y: `+=${innerHeight}`,
      rotation: () => gsap.utils.random(-90, 90),
      opacity: 0,
      duration: 0.7,
      ease: "power2.in",
      stagger: { each: 0.006, from: "random" },
    });
    gsap.to(root.current, { opacity: 0, duration: 0.4, delay: 0.7, onComplete: onClose });
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && open === null && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const thumb = Math.round(size * 1.12);

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Their photos, arranged in a heart"
      className="safe-pt safe-pb fixed inset-0 z-50 flex h-dvh flex-col items-center justify-between overflow-hidden bg-ink/95 backdrop-blur-sm"
    >
      <div className="hw-title flex w-full items-start justify-between px-5">
        <div>
          <p className="text-xs tracking-[0.35em] text-gold uppercase">You two</p>
          <h3 className="font-serif text-3xl text-cream italic md:text-4xl">One heart</h3>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="grid size-11 place-items-center rounded-full border border-white/15 bg-plum/70 text-cream"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="hw-heart relative flex-1 self-stretch">
        {pts.map((_, k) => {
          const photo = photoFor(k);
          return (
            <div
              key={k}
              className="hw-cell absolute top-1/2 left-1/2 hover:z-30"
              style={{ width: thumb, height: thumb, marginLeft: -thumb / 2, marginTop: -thumb / 2 }}
            >
              <motion.button
                type="button"
                onClick={() => setOpen(photo)}
                whileHover={{ scale: 2.4 }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
                aria-label={`View photo ${photo + 1}`}
                className="relative block size-full overflow-hidden rounded-[3px] border border-cream/70 bg-plum shadow-md shadow-black/40"
              >
                <Image src={HEART_PHOTOS[photo]} alt="" fill sizes={`${thumb * 2}px`} className="object-cover" />
              </motion.button>
            </div>
          );
        })}
      </div>

      <p className="pb-2 text-xs tracking-[0.3em] text-blush/70 uppercase">
        <span className="md:hidden">Tap</span>
        <span className="hidden md:inline">Hover or click</span> any photo
      </p>

      {open !== null && <Lightbox photos={HEART_PHOTOS} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}
