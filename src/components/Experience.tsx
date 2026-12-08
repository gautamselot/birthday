"use client";
import { useEffect, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import Envelope from "./sections/Envelope/Envelope";
import Intro from "./sections/Intro/Intro";
import HeartPhoto from "./sections/HeartPhoto/HeartPhoto";
import Cake from "./sections/Cake/Cake";
import Memories from "./sections/Memories/Memories";
import Videos from "./sections/Videos/Videos";
import Letter from "./sections/Letter/Letter";
import Finale from "./sections/Finale/Finale";
import MuteToggle from "./ui/MuteToggle";
import AutoScroll from "./ui/AutoScroll";

export default function Experience() {
  // started: envelope tapped (music on, page mounts underneath). done: envelope gone.
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);

  // The scrollbar comes back once the envelope unlocks the page, which changes the layout width.
  useEffect(() => {
    if (done) ScrollTrigger.refresh();
  }, [done]);

  return (
    <>
      {!done && <Envelope onStart={() => setStarted(true)} onDone={() => setDone(true)} />}
      {started && (
        <main className="relative overflow-x-clip">
          <Intro />
          <HeartPhoto />
          <Cake />
          <Memories />
          <Videos />
          <Letter />
          <Finale />
        </main>
      )}
      {done && (
        <div className="safe-pb pointer-events-none fixed right-4 bottom-0 z-40 flex flex-col gap-3">
          <AutoScroll />
          <MuteToggle />
        </div>
      )}
    </>
  );
}
