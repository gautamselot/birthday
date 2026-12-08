"use client";
import GuidingLight from "./GuidingLight";
import StoodUp from "./StoodUp";
import FightMeter from "./FightMeter";
import ScratchCard from "./ScratchCard";

export default function Sister() {
  return (
    <div id="sister">
      <GuidingLight />
      <StoodUp />
      <FightMeter />
      <ScratchCard />
    </div>
  );
}
