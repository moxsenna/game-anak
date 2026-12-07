"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { TactileButton } from "@/components/ui";

interface OrderStatusPayload {
  externalOrderId: string;
  paycoreOrderId: string | null;
  planType: string;
  amount: number;
  status: "pending" | "paid" | "failed" | "expired";
  checkoutUrl: string | null;
}

export function PaymentReturnStatus() {
  const searchParams = useSearchParams();
  const orderId =
    searchParams.get("external_order_id") || searchParams.get("order_id");

  const [order, setOrder] = useState<OrderStatusPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 20;

    async function poll() {
      try {
        const res = await fetch(
          `/api/payments/orders/${encodeURIComponent(orderId!)}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          if (!cancelled) {
            setError(
              res.status === 401
                ? "Silakan masuk akun orang tua untuk memeriksa status pembayaran."
                : "Data transaksi tidak ditemukan."
            );
          }
          return;
        }
        const data = (await res.json()) as OrderStatusPayload;
        if (cancelled) return;
        setOrder(data);

        if (data.status === "pending" && attempts < maxAttempts) {
          attempts += 1;
          setTimeout(poll, 3000);
        }
      } catch {
        if (!cancelled && attempts < maxAttempts) {
          attempts += 1;
          setTimeout(poll, 3000);
        }
      }
    }

    void poll();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  if (!orderId) {
    return (
      <div className="space-y-4">
        <p className="text-sm font-bold text-[var(--muted)]">
          ID pesanan tidak ditemukan di URL.
        </p>
        <Link href="/play">
          <TactileButton variant="primary" fullWidth>
            Kembali ke Beranda
          </TactileButton>
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <p className="text-sm font-bold text-rose-700">{error}</p>
        <Link href="/play">
          <TactileButton variant="primary" fullWidth>
            Kembali ke Beranda
          </TactileButton>
        </Link>
      </div>
    );
  }

  const status = order?.status ?? "pending";

  if (status === "paid") {
    return (
      <div className="space-y-4">
        <div className="text-5xl" aria-hidden="true">
          🎉
        </div>
        <h1 className="font-display text-2xl font-bold text-[var(--success-dark)]">
          Pembayaran QRIS Berhasil!
        </h1>
        <p className="text-sm font-bold text-[var(--muted)]">
          Akses penuh Logiko sudah aktif untuk akun Anda.
        </p>
        <Link href="/play">
          <TactileButton variant="success" fullWidth>
            Mulai Bermain Sekarang ▶
          </TactileButton>
        </Link>
      </div>
    );
  }

  if (status === "failed" || status === "expired") {
    return (
      <div className="space-y-4">
        <div className="text-5xl" aria-hidden="true">
          ⏳
        </div>
        <h1 className="font-display text-2xl font-bold text-[var(--text)]">
          Pembayaran Belum Selesai
        </h1>
        <p className="text-sm font-bold text-[var(--muted)]">
          Status transaksi: {status === "expired" ? "kedaluwarsa" : "gagal"}.
          Anda bisa membuat transaksi QRIS baru kapan saja.
        </p>
        <Link href="/play">
          <TactileButton variant="primary" fullWidth>
            Kembali ke Beranda
          </TactileButton>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-5xl animate-pulse" aria-hidden="true">
        📲
      </div>
      <h1 className="font-display text-2xl font-bold text-[var(--text)]">
        Menunggu Konfirmasi QRIS
      </h1>
      <p className="text-sm font-bold text-[var(--muted)]">
        Halaman ini otomatis memeriksa konfirmasi pembayaran dari PayCore. Jika
        QRIS belum dibayar, lanjutkan melalui tautan di bawah.
      </p>
      {order?.checkoutUrl ? (
        <a href={order.checkoutUrl} target="_self" rel="noopener noreferrer">
          <TactileButton variant="amber" fullWidth>
            Buka Halaman Pembayaran QRIS
          </TactileButton>
        </a>
      ) : null}
      <Link href="/play" className="block pt-1">
        <TactileButton variant="surface" size="sm" fullWidth>
          Kembali ke Beranda
        </TactileButton>
      </Link>
    </div>
  );
}
