"use client";
import { useEffect, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import Envelope from "./sections/Envelope/Envelope";
import Intro from "./sections/Intro/Intro";
import HerPhotos from "./sections/HerPhotos/HerPhotos";
import LoveStory from "./sections/LoveStory/LoveStory";
import HeartPhoto from "./sections/HeartPhoto/HeartPhoto";
import Videos from "./sections/Videos/Videos";
import CatchHearts from "./sections/Game/CatchHearts";
import Sister from "./sections/Sister/Sister";
import Balloons from "./sections/Balloons/Balloons";
import Cake from "./sections/Cake/Cake";
import Letter from "./sections/Letter/Letter";
import Finale from "./sections/Finale/Finale";
import MuteToggle from "./ui/MuteToggle";
import FullscreenToggle from "./ui/FullscreenToggle";
import AutoScroll from "./ui/AutoScroll";
import ScrollProgress from "./ui/ScrollProgress";
import PointerTrail from "./effects/PointerTrail";
import Ambient from "./effects/Ambient";

export default function Experience() {
  // started: envelope tapped (music on, page mounts underneath). done: envelope gone.
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);

  // The scrollbar comes back once the envelope unlocks the page, which changes the layout width.
  useEffect(() => {
    if (done) ScrollTrigger.refresh();
  }, [done]);

  return (
    <div className="grain">
      <PointerTrail />
      <Ambient />
      {!done && <Envelope onStart={() => setStarted(true)} onDone={() => setDone(true)} />}
      {started && (
        <main className="relative overflow-x-clip">
          <Intro />
          <HerPhotos />
          <LoveStory />
          <HeartPhoto />
          <Videos />
          <CatchHearts />
          <Sister />
          <Balloons />
          <Cake />
          <Letter />
          <Finale />
        </main>
      )}
      {done && (
        <>
          <ScrollProgress />
          <div className="safe-pb pointer-events-none fixed right-4 bottom-0 z-40 flex flex-col gap-3">
            <FullscreenToggle />
            <AutoScroll />
            <MuteToggle />
          </div>
        </>
      )}
    </div>
  );
}
