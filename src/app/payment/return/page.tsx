import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentReturnStatus } from "@/components/payment/payment-return-status";

export const metadata: Metadata = {
  title: "Status Pembayaran",
  description: "Memeriksa status konfirmasi pembayaran QRIS PayCore.",
};

export default function PaymentReturnPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
      <main className="w-full max-w-md rounded-[30px] border-4 border-white bg-white/95 p-6 text-center shadow-[0_10px_0_#CBD5E1,0_18px_36px_rgba(15,23,42,0.14)]">
        <Suspense
          fallback={
            <p className="text-sm font-bold text-[var(--muted)]">
              Memuat status pembayaran...
            </p>
          }
        >
          <PaymentReturnStatus />
        </Suspense>
      </main>
    </div>
  );
}
