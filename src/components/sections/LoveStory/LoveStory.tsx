"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Gem, Heart } from "lucide-react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { NICK, STORY, WEDDING_DATE } from "@/lib/constants";
import Lightbox from "@/components/ui/Lightbox";

const ALL = STORY.flatMap((c) => c.photos);

export default function LoveStory() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".ls-photo").forEach((p) => gsap.set(p, { rotation: Number(p.dataset.rot) }));
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".ls-head > *", { y: 40, opacity: 0, stagger: 0.12, duration: 0.9, scrollTrigger: { trigger: ".ls-head", start: "top 85%" } });
        const st = { trigger: ".ls-track", start: "top 60%", end: "bottom 60%", scrub: 0.6 };
        gsap.fromTo(".ls-line", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: st });
        gsap.fromTo(
          ".ls-dot",
          { y: 0 },
          { y: () => root.current!.querySelector<HTMLElement>(".ls-track")!.offsetHeight, ease: "none", scrollTrigger: { ...st, invalidateOnRefresh: true } },
        );
        gsap.to(".ls-dot-inner", { scale: 1.3, duration: 0.5, yoyo: true, repeat: -1, ease: "sine.inOut" });

        gsap.utils.toArray<HTMLElement>(".ls-ch").forEach((ch, k) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: ch, start: "top 75%" } });
          tl.from(ch.querySelector(".ls-pill"), { scale: 0, duration: 0.5, ease: "back.out(2.5)" })
            .from(ch.querySelectorAll(".ls-txt > *"), { x: k % 2 ? 40 : -40, opacity: 0, stagger: 0.1, duration: 0.7, ease: "power3.out" }, "-=0.2")
            .from(ch.querySelectorAll(".ls-photo"), { y: 120, rotation: 0, opacity: 0, stagger: 0.12, duration: 1, ease: "back.out(1.4)" }, "-=0.6");
        });
        gsap.to(".ls-gem", { rotationY: 360, duration: 3, repeat: -1, ease: "none" });
      });
    },
    { scope: root },
  );

  return (
    <section id="story" ref={root} className="relative px-5 py-24 md:px-10">
      <div className="ls-head text-center">
        <p className="text-sm tracking-[0.35em] text-gold uppercase">A love story</p>
        <h2 className="mt-3 font-serif text-5xl text-cream italic md:text-7xl">
          {NICK} <span className="font-script text-rose not-italic">&amp;</span> her person
        </h2>
        <p className="mx-auto mt-4 max-w-md text-blush/80">Scroll the story. Tap any photo to see it big.</p>
      </div>

      <div className="ls-track relative mx-auto mt-16 max-w-5xl">
        <div aria-hidden className="absolute top-0 left-[18px] h-full w-0.5 bg-white/10 md:left-1/2 md:-ml-px">
          <div className="ls-line h-full w-full origin-top rounded-full bg-gradient-to-b from-gold to-rose shadow-[0_0_10px_#f2a7b8]" />
        </div>
        <div className="ls-dot absolute top-0 left-[19px] z-10 -translate-x-1/2 -translate-y-1/2 md:left-1/2">
          <Heart className="ls-dot-inner size-6 fill-rose text-rose drop-shadow-[0_0_8px_#f2a7b8]" />
        </div>

        {STORY.map((ch, k) => {
          const right = k % 2 === 1;
          return (
            <div key={ch.title} className={`ls-ch relative mb-24 pl-12 last:mb-0 md:grid md:grid-cols-2 md:gap-16 md:pl-0`}>
              <span className="ls-pill absolute top-1 left-[19px] z-10 size-4 -translate-x-1/2 rounded-full border-2 border-gold bg-ink md:left-1/2" />
              <div className={`ls-txt ${right ? "md:order-2 md:pl-8" : "md:pr-8 md:text-right"}`}>
                <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-3 py-1 text-xs tracking-[0.25em] text-gold uppercase">
                  {k === 1 && <Gem className="ls-gem size-3.5" />} {ch.when}
                </p>
                <h3 className="mt-3 font-serif text-3xl text-cream italic md:text-5xl">{ch.title}</h3>
                <p className="mt-3 text-blush/85 md:text-lg">{ch.text}</p>
                {k === STORY.length - 1 && <Countdown />}
              </div>
              <div className={`relative mt-8 h-64 md:mt-0 md:h-80 ${right ? "md:order-1" : ""}`}>
                {ch.photos.map((src, j) => {
                  const idx = ALL.indexOf(src);
                  return (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setOpen(idx)}
                      aria-label="Open photo"
                      className="ls-photo absolute top-0 w-[44%] bg-cream p-1.5 pb-6 shadow-xl shadow-black/50 transition-transform duration-300 hover:z-10 hover:scale-110 md:w-[42%]"
                      data-rot={(j - 1) * 8}
                      style={{ left: `${j * 28}%`, marginTop: j === 1 ? 0 : 24 }}
                    >
                      <span className="relative block aspect-[3/4] bg-blush">
                        <Image src={src} alt="The two of them" fill sizes="(min-width: 768px) 20vw, 40vw" className="object-cover" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {open !== null && <Lightbox photos={ALL} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}

function Countdown() {
  const [left, setLeft] = useState<string | null>(null);
  useEffect(() => {
    if (!WEDDING_DATE) return;
    const target = new Date(`${WEDDING_DATE}T00:00:00`).getTime();
    const tick = () => {
      const ms = Math.max(0, target - Date.now());
      const d = Math.floor(ms / 864e5);
      const h = Math.floor((ms / 36e5) % 24);
      const m = Math.floor((ms / 6e4) % 60);
      setLeft(`${d} days · ${h} hrs · ${m} min`);
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return (
    <p className="mt-5 inline-block rounded-2xl bg-gradient-to-r from-rose/20 to-gold/20 px-4 py-3 font-serif text-xl text-cream">
      {left ? `${left} to go 💍` : "Countdown to February is on 💍"}
    </p>
  );
}
