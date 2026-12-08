"use client";
import { useSyncExternalStore } from "react";
import { Maximize } from "lucide-react";
import { motion } from "motion/react";
import { enterFullscreen, fullscreenSupported, isFullscreen, onFullscreenChange } from "@/lib/fullscreen";

/** Shown only where fullscreen works and she has left it (e.g. swiped back): one tap to return. */
export default function FullscreenToggle() {
  const show = useSyncExternalStore(onFullscreenChange, () => fullscreenSupported() && !isFullscreen(), () => false);
  if (!show) return null;
  return (
    <motion.button
      type="button"
      onClick={enterFullscreen}
      whileTap={{ scale: 0.9 }}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      aria-label="Go full screen"
      className="pointer-events-auto grid size-12 place-items-center rounded-full border border-white/15 bg-plum/80 text-cream shadow-lg backdrop-blur-md"
    >
      <Maximize className="size-5" />
    </motion.button>
  );
}
