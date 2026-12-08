"use client";
import { useCallback, useEffect, useRef } from "react";
import { takeAudioContext } from "@/lib/audio";

const CALIBRATE_MS = 600; // listen to the room first, so a noisy room doesn't trigger instantly
const SUSTAIN_MS = 350; // a blow must last this long (a word or a clap won't)
const MIN_RMS = 0.08;

/** Detects a sustained blow into the microphone. Always stops tracks and closes the AudioContext. */
export function useMicBlow(onBlow: () => void) {
  const cleanup = useRef<(() => void) | null>(null);
  const run = useRef(0);
  const onBlowRef = useRef(onBlow);
  useEffect(() => {
    onBlowRef.current = onBlow;
  }, [onBlow]);

  const stop = useCallback(() => {
    run.current++;
    cleanup.current?.();
    cleanup.current = null;
  }, []);

  /** Throws if permission is denied or no mic exists. onLevel gets 0..1 each frame. */
  const start = useCallback(
    async (onLevel?: (v: number) => void) => {
      stop();
      const id = run.current;
      const stream = await navigator.mediaDevices.getUserMedia({
        // Browser noise suppression treats blowing as noise and removes it.
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      if (id !== run.current) return stream.getTracks().forEach((t) => t.stop()); // stopped while asking
      const ctx = takeAudioContext();
      await ctx.resume();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      const t0 = performance.now();
      let last = t0;
      let noise = 0;
      let samples = 0;
      let hot = 0;
      let raf = 0;

      const tick = (now: number) => {
        analyser.getFloatTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += v * v;
        const rms = Math.sqrt(sum / buf.length);
        const dt = now - last;
        last = now;
        if (now - t0 < CALIBRATE_MS) {
          noise += rms;
          samples++;
        } else {
          const threshold = Math.max(MIN_RMS, (noise / Math.max(samples, 1)) * 4);
          onLevel?.(Math.min(rms / threshold, 1));
          hot = rms > threshold ? hot + dt : Math.max(0, hot - dt * 0.5);
          if (hot >= SUSTAIN_MS) {
            stop();
            onBlowRef.current();
            return;
          }
        }
        raf = requestAnimationFrame(tick);
      };
      cleanup.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close();
      };
      raf = requestAnimationFrame(tick);
    },
    [stop],
  );

  useEffect(() => stop, [stop]);
  return { start, stop };
}
