import type { Metadata } from "next";
import { PatternGameRunner } from "@/components/game/runners/pattern-game-runner";
import { PATTERN_LEVELS } from "@/data/levels";

export const metadata: Metadata = {
  title: "Jembatan Pola",
  description:
    "Susun kepingan pola yang hilang agar jembatan tersambung untuk anak usia 6–9 tahun.",
};

export default function PlayPatternPage() {
  return <PatternGameRunner levels={PATTERN_LEVELS} />;
}
