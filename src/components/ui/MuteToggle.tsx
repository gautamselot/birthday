"use client";
import { useSyncExternalStore } from "react";
import { Music, VolumeX } from "lucide-react";
import { motion } from "motion/react";
import { music } from "@/lib/audio";

export default function MuteToggle() {
  const on = useSyncExternalStore(music.subscribe, music.isOn, () => false);
  return (
    <motion.button
      type="button"
      onClick={() => music.toggle()}
      whileTap={{ scale: 0.9 }}
      aria-label={on ? "Mute music" : "Play music"}
      aria-pressed={on}
      className="pointer-events-auto grid size-12 place-items-center rounded-full border border-white/15 bg-plum/80 text-cream shadow-lg backdrop-blur-md"
    >
      {on ? <Music className="size-5" /> : <VolumeX className="size-5" />}
    </motion.button>
  );
}
