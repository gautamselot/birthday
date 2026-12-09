"use client";
/** Background music singleton. Starts only from a user gesture; components can "hold" it (mic, videos). */
let el: HTMLAudioElement | null = null;
let wanted = false;
let holds = 0;
const listeners = new Set<() => void>();

function sync() {
  if (!el) return;
  if (wanted && holds === 0) void el.play().catch(() => {});
  else el.pause();
  listeners.forEach((l) => l());
}

let ctx: AudioContext | null = null;
/**
 * An AudioContext unlocked during the envelope tap. iOS only lets a context start inside a gesture,
 * and the cake listens for a blow later without one. The mic hook takes it over and closes it.
 */
export function takeAudioContext() {
  const c = ctx && ctx.state !== "closed" ? ctx : new AudioContext();
  ctx = null;
  return c;
}

export const music = {
  /** Call synchronously inside a tap/click handler (iOS requirement). */
  start() {
    if (!el) {
      el = new Audio("/audio/music.mp3");
      el.loop = true;
      // Older/in-app browsers can throw here; the envelope must still open.
      try {
        ctx = new AudioContext();
        void ctx.resume();
      } catch {}
    }
    wanted = true;
    sync();
  },
  toggle() {
    wanted = !wanted;
    sync();
  },
  /** Pause the music until the returned release() is called. */
  hold() {
    holds++;
    sync();
    let done = false;
    return () => {
      if (done) return;
      done = true;
      holds--;
      sync();
    };
  },
  isOn: () => wanted,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
};
