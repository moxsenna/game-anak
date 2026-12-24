import type { PricingPlanId } from "@/lib/game-types";

interface PricingPlan {
  title: string;
  amount: number;
  terms: string;
  benefits: readonly string[];
}

export const PAID_PLAN_BENEFITS = [
  "Main bebas iklan",
  "Hingga 3 profil anak",
  "Sinkronisasi progres opsional",
] as const;

export const NEW_GAME_CONTENT_BENEFIT = "Level dan jenis permainan baru akan terus ditambahkan dan bisa dimainkan tanpa biaya tambahan selama akses paket masih aktif.";

/** Shown wherever a plan is sold; /refund and /terms describe how to claim it. */
export const SATISFACTION_GUARANTEE = "Garansi 7 hari: kalau anak tidak suka, uang kembali.";

export const PRICING_PLANS: Record<PricingPlanId, PricingPlan> = {
  lifetime_49k: {
    title: "Akses selamanya",
    amount: 49_000,
    terms: "Bayar sekali untuk akses semua level tanpa batas waktu",
    benefits: [NEW_GAME_CONTENT_BENEFIT, "Bebas biaya perpanjangan"],
  },
  monthly_40k: {
    title: "Akses 30 hari",
    amount: 40_000,
    terms: "Akses penuh selama 30 hari",
    benefits: ["Bisa diperpanjang kapan saja", "Tanpa perpanjangan otomatis"],
  },
};

const rupiah = new Intl.NumberFormat("id-ID");

export function formatRupiah(amount: number) {
  return `Rp${rupiah.format(amount)}`;
}
