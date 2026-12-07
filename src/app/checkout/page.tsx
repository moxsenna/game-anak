import { connection } from "next/server";
import { ParentCheckout } from "@/components/marketing/parent-checkout";
import { ParentPage } from "@/components/marketing/parent-page";
import { PAYCORE_PLAN_CATALOG } from "@/lib/paycore";

export const metadata = { title: "Paket untuk orang tua" };
const rupiah = new Intl.NumberFormat("id-ID");
const { lifetime_49k, monthly_40k } = PAYCORE_PLAN_CATALOG;

export default async function CheckoutPage() {
  await connection();
  return (
    <ParentPage>
      <section className="max-w-3xl rounded-3xl border border-emerald-900/15 bg-white p-6 text-emerald-950 sm:p-10">
        <h1 className="font-display text-4xl font-semibold">Buka semua level Logiko</h1>
        <p className="mt-3">Dapatkan akses ke 1.200 level di enam dunia dengan akun orang tua.</p>
        <div className="my-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-[#eaf0d9] p-4">
            <h2>Akses penuh selamanya</h2>
            <p className="font-display text-3xl font-semibold">Rp{rupiah.format(lifetime_49k.amount)}</p>
            <p className="mt-1 text-sm">Sekali bayar</p>
          </div>
          <div className="rounded-xl bg-[#fff2cd] p-4">
            <h2>Akses 30 hari</h2>
            <p className="font-display text-3xl font-semibold">Rp{rupiah.format(monthly_40k.amount)}</p>
            <p className="mt-1 text-sm">Perpanjangan manual</p>
          </div>
        </div>
        <p className="mb-5 text-sm">Bayar dengan QRIS melalui AppVibe PayCore. Baca <a className="underline" href="/terms">ketentuan pembelian</a> dan <a className="underline" href="/refund">kebijakan pengembalian dana</a>.</p>
        <ParentCheckout pixelId={process.env.META_PIXEL_ID} />
      </section>
    </ParentPage>
  );
}
