import type { Metadata } from "next";
import { BalanceGameRunner } from "@/components/game/runners/balance-game-runner";

export const metadata: Metadata = {
  title: "Timbangan Ajaib",
  description: "Pilih angka yang membuat kedua sisi timbangan seimbang.",
};

export default function PlayBalancePage() {
  return <BalanceGameRunner />;
}
