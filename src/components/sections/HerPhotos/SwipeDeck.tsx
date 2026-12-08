"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Heart, X } from "lucide-react";
import { SOLO_PHOTOS } from "@/lib/constants";
import { burst } from "@/components/effects/burst";

const CAPTIONS = ["that smile though", "main character energy", "golden hour queen", "effortlessly pretty", "the birthday girl", "bride-to-be glow", "too cute to handle", "our sunshine"];
const VISIBLE = 4;

/** Tinder-style stack: drag or tap to throw the top photo away. Motion owns every card transform. */
export default function SwipeDeck() {
  const [order, setOrder] = useState(() => SOLO_PHOTOS.map((_, i) => i));
  const [fly, setFly] = useState<{ id: number; dir: number } | null>(null);
  const [seen, setSeen] = useState(0);
  const [loves, setLoves] = useState(0);

  const landedId = useRef<number | null>(null);
  const throwTop = (dir: number) => {
    if (fly) return;
    landedId.current = null;
    setFly({ id: order[0], dir });
  };
  // Motion can report completion more than once; count each throw once.
  const landed = (id: number) => {
    if (landedId.current === id) return;
    landedId.current = id;
    setOrder((o) => [...o.slice(1), o[0]]);
    setSeen((s) => s + 1);
    setFly(null);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative aspect-[3/4] w-[min(78vw,360px)]">
        {order
          .slice(0, VISIBLE + 1)
          .map((id, depth) => ({ id, depth }))
          .reverse()
          .map(({ id, depth }) => {
            const top = depth === 0;
            const flying = fly?.id === id;
            return (
              <motion.div
                key={id}
                className="absolute inset-0 cursor-grab touch-pan-y bg-cream p-2.5 pb-14 shadow-2xl shadow-black/50 active:cursor-grabbing"
                style={{ zIndex: VISIBLE + 1 - depth }}
                initial={false}
                animate={
                  flying
                    ? { x: fly.dir * 520, rotate: fly.dir * 28, opacity: 0 }
                    : { x: 0, y: depth * 12, scale: 1 - depth * 0.05, rotate: top ? 0 : (depth % 2 ? 1 : -1) * depth * 2.5, opacity: depth < VISIBLE ? 1 : 0 }
                }
                transition={flying ? { duration: 0.45, ease: "easeIn" } : { type: "spring", stiffness: 260, damping: 24 }}
                onAnimationComplete={() => flying && landed(id)}
                drag={top && !fly ? "x" : false}
                dragSnapToOrigin
                whileDrag={{ scale: 1.03 }}
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 500) throwTop(Math.sign(info.offset.x) || 1);
                }}
                onTap={() => top && throwTop(1)}
              >
                <div className="relative size-full overflow-hidden bg-blush">
                  <Image src={SOLO_PHOTOS[id]} alt={`Chaitali, photo ${id + 1}`} fill sizes="(min-width: 768px) 360px, 78vw" className="pointer-events-none object-cover" draggable={false} />
                </div>
                <p className="absolute inset-x-0 bottom-3 text-center font-script text-2xl text-wine">{CAPTIONS[id % CAPTIONS.length]}</p>
              </motion.div>
            );
          })}
      </div>

      <div className="mt-8 flex items-center gap-5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          onClick={() => throwTop(-1)}
          aria-label="Skip photo"
          className="grid size-12 place-items-center rounded-full border border-white/15 bg-plum/70 text-cream"
        >
          <X className="size-5" />
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.8 }}
          whileHover={{ scale: 1.08 }}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            burst(r.left + r.width / 2, r.top + r.height / 2, { count: 18 });
            setLoves((l) => l + 1);
            throwTop(1);
          }}
          aria-label="Love this photo"
          className="grid size-16 place-items-center rounded-full bg-gradient-to-br from-rose to-[#ff6f91] text-ink shadow-lg shadow-rose/30"
        >
          <Heart className="size-7 fill-ink" />
        </motion.button>
        <p className="w-12 text-sm text-blush/70 tabular-nums">
          {(seen % SOLO_PHOTOS.length) + 1}/{SOLO_PHOTOS.length}
        </p>
      </div>
      <p className="mt-3 h-5 text-sm text-gold">{loves > 0 && `${loves} photo${loves > 1 ? "s" : ""} loved ♥`}</p>
    </div>
  );
}
