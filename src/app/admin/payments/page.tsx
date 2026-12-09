import { count, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { getDb } from "@/db";
import { paymentOrders, user } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";
import { isManualPayment, PAYMENT_STATUS_LABELS } from "@/lib/manual-payment";
import { formatRupiah, PRICING_PLANS } from "@/lib/pricing-plans";
import { Panel, Status } from "../panel";
import styles from "../admin.module.css";

const PAGE_SIZE = 20;
const dateFormat = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

function pageHref(page: number) {
  return page > 1 ? `/admin/payments?page=${page}` : "/admin/payments";
}

export default async function PaymentsPage({ searchParams }: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const requestedPage = typeof params.page === "string" ? Number(params.page) : 1;
  const db = getDb();
  const [{ total }] = await db.select({ total: count() }).from(paymentOrders);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Number.isSafeInteger(requestedPage) ? Math.min(Math.max(1, requestedPage), pageCount) : 1;
  const orders = await db.select({
    id: paymentOrders.id,
    reference: paymentOrders.externalOrderId,
    providerReference: paymentOrders.paycoreOrderId,
    userId: paymentOrders.userId,
    name: user.name,
    planType: paymentOrders.planType,
    status: paymentOrders.status,
    amount: paymentOrders.amount,
    currency: paymentOrders.currency,
    createdAt: paymentOrders.createdAt,
  }).from(paymentOrders)
    .innerJoin(user, eq(user.id, paymentOrders.userId))
    .orderBy(desc(paymentOrders.createdAt), desc(paymentOrders.id))
    .limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE);

  return (
    <Panel active="payments" admin={admin} title="Pembayaran" description="Pantau transaksi PayCore dan pembayaran yang dicatat manual.">
      <section className={styles.card} aria-label="Daftar transaksi pembayaran">
        <div className={styles.tableToolbar}><strong>{total.toLocaleString("id-ID")} transaksi</strong></div>
        {orders.length ? (
          <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Tabel transaksi pembayaran">
            <table className={`${styles.table} ${styles.paymentTable}`}>
              <thead>
                <tr>
                  <th scope="col">Referensi</th>
                  <th scope="col">Akun</th>
                  <th scope="col">Paket</th>
                  <th scope="col">Nominal</th>
                  <th scope="col">Status</th>
                  <th scope="col">Dibuat (WIB)</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className={styles.paymentReference}>
                      <strong>{isManualPayment(order.reference) ? "Manual" : "PayCore"}</strong>
                      <div>{order.reference}</div>
                      {order.providerReference ? <small>ID PayCore: {order.providerReference}</small> : null}
                    </td>
                    <td><Link className={styles.textLink} href={`/admin/users/${encodeURIComponent(order.userId)}`}>{order.name}</Link></td>
                    <td>{PRICING_PLANS[order.planType].title}</td>
                    <td className={styles.paymentAmount}>{order.currency === "IDR"
                      ? formatRupiah(order.amount)
                      : `${order.currency} ${order.amount.toLocaleString("id-ID")}`}</td>
                    <td><Status positive={order.status === "paid"}>{PAYMENT_STATUS_LABELS[order.status]}</Status></td>
                    <td><time dateTime={order.createdAt.toISOString()}>{dateFormat.format(order.createdAt)}</time></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className={styles.empty}>Belum ada transaksi tercatat.</p>}
        {pageCount > 1 ? (
          <nav className={styles.pagination} aria-label="Halaman transaksi">
            {page > 1 ? <Link className={styles.secondaryButton} href={pageHref(page - 1)}>Sebelumnya</Link> : null}
            <span>Halaman {page} dari {pageCount}</span>
            {page < pageCount ? <Link className={styles.secondaryButton} href={pageHref(page + 1)}>Berikutnya</Link> : null}
          </nav>
        ) : null}
      </section>
    </Panel>
  );
}
