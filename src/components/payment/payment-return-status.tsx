"use client";

import { GameAssetIcon } from "@/components/game/assets";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { OfflinePackPanel } from "@/components/game/offline-pack-panel";
import { ParentAuthModal } from "@/components/game/parent-auth-modal";
import { parentButton } from "@/components/marketing/parent-page";
import { useOfflinePack } from "@/hooks/use-offline-pack";

type Order = { status: "pending" | "paid" | "failed" | "expired"; checkoutUrl: string | null };
type Check = { kind: "checking" | "sign-in" | "missing" }
  | { kind: "unavailable" | "paused"; checkoutUrl: string | null }
  | { kind: "order"; order: Order };

const CHECK_LIMIT = 21;
const CHECK_INTERVAL = 3000;

export function PaymentReturnStatus() {
  const params = useSearchParams();
  const orderId = params.get("external_order_id") || params.get("order_id");
  return <OrderStatus key={orderId ?? ""} orderId={orderId} />;
}

function OrderStatus({ orderId }: { orderId: string | null }) {
  const [check, setCheck] = useState<Check>({ kind: "checking" });
  const [attempt, setAttempt] = useState(0);
  const [showSignIn, setShowSignIn] = useState(false);

  function retry() {
    setCheck({ kind: "checking" });
    setAttempt((value) => value + 1);
  }

  useEffect(() => {
    if (!orderId) return;
    const controller = new AbortController();
    let count = 0;
    let transientFailures = 0;
    let pendingCheckoutUrl: string | null = null;
    let timer: ReturnType<typeof setTimeout>;

    function schedule() {
      timer = setTimeout(() => void poll(), CHECK_INTERVAL);
    }

    async function poll() {
      count += 1;
      try {
        const response = await fetch("/api/payments/orders/" + encodeURIComponent(orderId!), {
          cache: "no-store",
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (response.status === 401) return setCheck({ kind: "sign-in" });
        if (response.status === 404) return setCheck({ kind: "missing" });
        if (!response.ok) throw new Error("Order status unavailable");

        const order = await response.json() as Order;
        if (controller.signal.aborted) return;
        transientFailures = 0;
        if (order.status !== "pending") return setCheck({ kind: "order", order });
        pendingCheckoutUrl = order.checkoutUrl;
        if (count >= CHECK_LIMIT) return setCheck({ kind: "paused", checkoutUrl: pendingCheckoutUrl });
        setCheck({ kind: "order", order });
        schedule();
      } catch {
        if (controller.signal.aborted) return;
        transientFailures += 1;
        if (transientFailures >= 3 || count >= CHECK_LIMIT) {
          setCheck({ kind: "unavailable", checkoutUrl: pendingCheckoutUrl });
        } else {
          setCheck(pendingCheckoutUrl ? { kind: "order", order: { status: "pending", checkoutUrl: pendingCheckoutUrl } } : { kind: "checking" });
          schedule();
        }
      }
    }

    void poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [orderId, attempt]);

  const order = check.kind === "order" ? check.order : null;
  const paid = order?.status === "paid";
  const offlinePack = useOfflinePack(paid || undefined);
  const unsuccessful = order?.status === "failed" || order?.status === "expired";
  const paused = check.kind === "paused" || check.kind === "unavailable";
  const checkoutUrl = paused ? check.checkoutUrl
    : order?.status === "pending" ? order.checkoutUrl : null;
  let title = "Menunggu Konfirmasi QRIS";
  let message = order?.checkoutUrl
    ? "Status diperiksa otomatis. Jika belum membayar, buka kembali halaman QRIS."
    : "Status sedang diperiksa otomatis. Jika sudah membayar, tunggu konfirmasi akses.";
  if (!orderId || check.kind === "missing") {
    title = "Pesanan tidak ditemukan";
    message = "Periksa tautan yang diberikan saat memulai pembayaran. Hubungi bantuan jika sudah membayar.";
  } else if (paid) {
    title = "Pembayaran QRIS Berhasil!";
    message = "Akses penuh Logiko sudah aktif untuk akun Anda.";
  } else if (unsuccessful) {
    title = "Pembayaran Belum Selesai";
    message = order.status === "expired"
      ? "Pesanan kedaluwarsa. Anda bisa kembali ke pilihan paket untuk membuat pesanan baru."
      : "Pembayaran gagal. Jika saldo terpotong, periksa status kembali atau hubungi bantuan sebelum membayar lagi.";
  } else if (check.kind === "sign-in") {
    title = "Masuk untuk memeriksa pesanan";
    message = "Gunakan akun orang tua yang membuat pesanan ini.";
  } else if (paused) {
    title = check.kind === "paused" ? "Pemeriksaan otomatis dijeda" : "Status pembayaran belum bisa diperiksa";
    message = "Periksa kembali status pesanan. Jika sudah membayar, gunakan referensi ini untuk menghubungi bantuan.";
  }

  return (
    <div className="space-y-4">
      <div role="status" aria-atomic="true" className="space-y-2">
        <h1 className="font-display text-2xl font-bold text-emerald-950">{title}</h1>
        <p className="text-sm font-bold text-[var(--muted)]">{message}</p>
      </div>
      {orderId ? <p className="text-sm wrap-anywhere">Referensi pesanan <strong>{orderId}</strong></p> : null}
      {paid ? <OfflinePackPanel pack={offlinePack} /> : null}
      <div className="flex flex-wrap justify-center gap-2">
        {paid ? <Link href="/play" className={parentButton}>Mulai Bermain Sekarang <GameAssetIcon token="▶" /></Link> : null}
        {check.kind === "sign-in" ? <button className={parentButton} type="button" onClick={() => setShowSignIn(true)}>Masuk ke akun orang tua</button> : null}
        {orderId && (paused || unsuccessful) ? (
          <button className={parentButton} type="button" onClick={retry}>Periksa lagi</button>
        ) : null}
        {unsuccessful ? <Link href="/checkout" className={parentButton}>Lihat pilihan paket</Link> : null}
        {checkoutUrl ? <a className={parentButton} href={checkoutUrl}>Buka Halaman Pembayaran QRIS</a> : null}
        {!paid ? <Link className="inline-flex min-h-11 items-center px-2 font-bold underline" href="/support">Bantuan pembayaran</Link> : null}
      </div>
      {showSignIn ? (
        <ParentAuthModal
          open
          loginOnly
          resetHref={"/reset-password?pesanan=" + encodeURIComponent(orderId ?? "")}
          subtitle="Setelah masuk, kami akan memeriksa pesanan yang sama."
          onClose={() => setShowSignIn(false)}
          onAuthenticated={() => { setShowSignIn(false); retry(); }}
        />
      ) : null}
    </div>
  );
}
