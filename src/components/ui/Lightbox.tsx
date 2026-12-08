"use client";
import { useEffect, useLayoutEffect } from "react";
import { lockScroll } from "@/lib/lock";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type Props = { photos: string[]; index: number; onChange: (i: number) => void; onClose: () => void };

export default function Lightbox({ photos, index, onChange, onClose }: Props) {
  const n = photos.length;
  const go = (d: number) => onChange((index + d + n) % n);

  useLayoutEffect(() => lockScroll(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onChange((index + 1) % n);
      if (e.key === "ArrowLeft") onChange((index - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, n, onChange, onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={onClose}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={index}
          className="relative h-[80dvh] w-[92vw] max-w-3xl"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ duration: 0.3 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.6}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60) go(1);
            else if (info.offset.x > 60) go(-1);
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <Image src={photos[index]} alt={`Photo ${index + 1}`} fill sizes="(min-width: 768px) 768px, 92vw" className="pointer-events-none object-contain" />
        </motion.div>
      </AnimatePresence>

      <button type="button" aria-label="Close photo" onClick={onClose} className="safe-pt absolute top-0 right-4 grid size-11 place-items-center text-cream">
        <X className="size-6" />
      </button>
      <button type="button" aria-label="Previous photo" onClick={(e) => (e.stopPropagation(), go(-1))} className="absolute left-2 grid size-11 place-items-center rounded-full bg-white/10 text-cream md:left-8">
        <ChevronLeft className="size-6" />
      </button>
      <button type="button" aria-label="Next photo" onClick={(e) => (e.stopPropagation(), go(1))} className="absolute right-2 grid size-11 place-items-center rounded-full bg-white/10 text-cream md:right-8">
        <ChevronRight className="size-6" />
      </button>
      <p className="safe-pb absolute bottom-0 text-xs tracking-widest text-cream/60">
        {index + 1} / {n}
      </p>
    </motion.div>
  );
}
