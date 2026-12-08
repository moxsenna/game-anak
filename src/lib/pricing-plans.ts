import type { PricingPlanId } from "@/lib/game-types";

interface PricingPlan {
  title: string;
  amount: number;
  terms: string;
  referenceAmount?: number;
}

export const PRICING_PLANS: Record<PricingPlanId, PricingPlan> = {
  lifetime_49k: { title: "Akses selamanya", amount: 49_000, referenceAmount: 200_000, terms: "Bayar sekali untuk akses semua level tanpa batas waktu" },
  monthly_40k: { title: "Akses 30 hari", amount: 40_000, terms: "Berakhir otomatis, perpanjang manual" },
};

const rupiah = new Intl.NumberFormat("id-ID");

export function formatRupiah(amount: number) {
  return `Rp${rupiah.format(amount)}`;
}
