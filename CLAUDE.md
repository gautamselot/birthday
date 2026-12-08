@AGENTS.md
# Birthday Experience — Project Guide for Claude

A premium, highly animated, mobile-first birthday website for my sister (and her future husband).
Static site, no backend. Deployed on Vercel from GitHub (`gautamselot/birthday`).

## Targets (in priority order)
1. iPhone Safari (test real device)
2. Android Chrome (test real device)
3. Desktop browsers. Desktop gets its OWN composition: never just scale the mobile layout up or the desktop layout down.

## Stack
- Next.js (App Router, `src/` dir, TypeScript strict, Turbopack), React, Tailwind CSS v4
- GSAP + `@gsap/react` (`useGSAP`): PRIMARY engine for cinematic sequences, timelines, ScrollTrigger
- Motion (`motion/react`): small component-level interactions only (hover, tap, layout, presence)
- Lucide React for icons
- Web Audio API (no library) for the microphone candle-blow detection
- Optional, add only when a section needs it: `lenis`, `@rive-app/react-canvas`, `@lottiefiles/dotlottie-react`, `three` / `@react-three/fiber`

## Hard rules
- Do NOT add a dependency without asking me first and saying why.
- Before using any library API, check current docs with Context7 (and the GSAP skills for GSAP). Don't write library code from memory.
- One animation engine per element. GSAP and Motion must never animate the same node/property.
- Animate `transform` and `opacity` only. No animating width/height/top/left/box-shadow/filter on large areas.
- All GSAP code goes through `useGSAP(() => {...}, { scope: containerRef })` inside `'use client'` components, so it is cleaned up on unmount. Register plugins once in `src/lib/gsap.ts`.
- Responsive animation uses `gsap.matchMedia()` with mobile / desktop / `(prefers-reduced-motion: reduce)` branches.
- Every animated section must have a reduced-motion version that still tells the story.
- Audio never autoplays. Music starts only after a user gesture (opening the envelope) and has a visible mute/play control.
- Microphone: ask only when the user reaches the cake, explain why first, and always offer a tap-to-blow fallback. Stop all mic tracks and close the AudioContext when done. `getUserMedia` needs HTTPS (or localhost): test mic on a Vercel preview URL on phones.
- Use `100svh`/`100dvh` (not `100vh`) and respect `env(safe-area-inset-*)` for iPhone notches.
- Images through `next/image`; fonts through `next/font`; videos as compressed MP4 (H.264) with `playsInline muted` for autoplay previews and a poster image.
- Keep each experience section self-contained in `src/components/sections/<Name>/`.

## Folder structure
```
src/
  app/            layout.tsx, page.tsx, globals.css (Tailwind + design tokens)
  components/
    sections/     Envelope/, Intro/, HeartPhoto/, Cake/, Memories/, Videos/, Letter/, Finale/
    ui/           Button, MuteToggle, Polaroid, ...
    effects/      Confetti, Fireworks, Particles
  hooks/          useMicBlow.ts, useReducedMotion.ts, useAudio.ts
  lib/            gsap.ts (plugin registration), audio.ts, constants.ts
public/
  images/  videos/  audio/  animations/   (rive / lottie files)
```

## Commands
- `npm run dev`: local dev (phone: use the "Network" URL it prints, same Wi-Fi)
- `npm run build && npm run start`: production check before pushing
- `npm run lint`

## Verifying work
- After UI changes, use Playwright MCP to open http://localhost:3000 at 390x844 (iPhone) and 1440x900 (desktop), take screenshots, and check the console for errors.
- Keep the main thread light: no layout thrashing, lazy-load heavy sections, dispose WebGL/audio resources on unmount.

## Git
- Small commits with clear messages. `main` deploys to production on Vercel; work on branches for big sections (each branch gets a preview URL).
