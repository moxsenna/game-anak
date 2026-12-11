import { ParentCheckout } from "@/components/marketing/parent-checkout";
import { LifetimeOfferContent } from "@/components/marketing/lifetime-offer";
import { ParentPage } from "@/components/marketing/parent-page";
import { formatRupiah, NEW_GAME_CONTENT_BENEFIT, PAID_PLAN_BENEFITS, PRICING_PLANS } from "@/lib/pricing-plans";

export const metadata = { title: "Paket untuk orang tua" };

export default async function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  const { paket } = await searchParams;
  const initialPlan = paket === "selamanya"
    ? "lifetime_49k"
    : paket === "30-hari" ? "monthly_40k" : undefined;
  return (
    <ParentPage>
      <section className="max-w-3xl rounded-3xl border border-emerald-900/15 bg-white p-6 text-emerald-950 sm:p-10">
        <h1 className="font-display text-4xl font-semibold">Buka semua level Logiko</h1>
        <p className="mt-3">Pilih akses 30 hari atau bayar sekali untuk membuka semua dunia selamanya.</p>
        <p className="mt-2 text-sm font-bold">{NEW_GAME_CONTENT_BENEFIT}</p>
        <div className="my-6 grid gap-3 sm:grid-cols-2">
          {Object.entries(PRICING_PLANS).map(([id, plan]) => {
            const benefits = [...plan.benefits, ...PAID_PLAN_BENEFITS]
              .filter((benefit) => benefit !== NEW_GAME_CONTENT_BENEFIT);
            const details = (
              <>
                <p className="flex flex-wrap items-baseline gap-x-2 font-display text-3xl font-semibold">
                  {plan.referenceAmount && <s className="text-sm font-semibold text-emerald-800"><span className="sr-only">Harga acuan </span>{formatRupiah(plan.referenceAmount)}</s>}
                  <span>{formatRupiah(plan.amount)}</span>
                </p>
                <p className="mt-1 text-sm">{plan.terms}</p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                  {benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}
                </ul>
                {id === initialPlan && <p className="mt-2 text-xs font-extrabold text-emerald-900">Paket pilihan Anda</p>}
              </>
            );
            return (
              <div key={id} className={id === initialPlan ? "rounded-xl border border-emerald-800 bg-[#eaf0d9] p-4" : "rounded-xl border border-emerald-900/15 bg-[#fffaf0] p-4"}>
                <h2>{plan.title}</h2>
                {id === "lifetime_49k" ? <LifetimeOfferContent>{details}</LifetimeOfferContent> : details}
              </div>
            );
          })}
        </div>
        <p className="mb-5 text-sm">Bayar dengan QRIS melalui AppVibe PayCore. Baca <a className="underline" href="/terms">ketentuan pembelian</a> dan <a className="underline" href="/refund">kebijakan pengembalian dana</a>.</p>
        <ParentCheckout pixelId={process.env.META_PIXEL_ID} initialPlan={initialPlan} />
      </section>
    </ParentPage>
  );
}
