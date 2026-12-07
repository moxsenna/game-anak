import type { Metadata } from "next";
import { TargetGameRunner } from "@/components/game/runners/target-game-runner";
import { TARGET_LEVELS } from "@/data/levels";

export const metadata: Metadata = {
  title: "Target Angka",
  description:
    "Gabungkan kartu angka hingga tepat mencapai angka target untuk anak usia 6–9 tahun.",
};

export default function PlayTargetPage() {
  return <TargetGameRunner levels={TARGET_LEVELS} />;
}
