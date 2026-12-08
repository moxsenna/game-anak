import { count, desc, eq, gt, and } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { paymentOrders, session, user } from "@/db/schema";
import { getAdminUserIds, requireAdmin } from "@/lib/admin-auth";
import { isManualPayment, PAYMENT_STATUS_LABELS } from "@/lib/manual-payment";
import { formatRupiah, PRICING_PLANS } from "@/lib/pricing-plans";
import { createManualPayment, revokeUserSessions, updateManualPayment, updateUserName } from "../../actions";
import { AdminForm } from "../../admin-form";
import { Panel, Status } from "../../panel";
import styles from "../../admin.module.css";

const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const db = getDb();
  const [[account], [{ activeSessions }], orders] = await Promise.all([
    db.select({ name: user.name, email: user.email, emailVerified: user.emailVerified, createdAt: user.createdAt })
      .from(user).where(eq(user.id, id)).limit(1),
    db.select({ activeSessions: count() }).from(session)
      .where(and(eq(session.userId, id), gt(session.expiresAt, new Date()))),
    db.select({
      id: paymentOrders.id,
      reference: paymentOrders.externalOrderId,
      planType: paymentOrders.planType,
      status: paymentOrders.status,
      amount: paymentOrders.amount,
      createdAt: paymentOrders.createdAt,
    }).from(paymentOrders).where(eq(paymentOrders.userId, id))
      .orderBy(desc(paymentOrders.createdAt), desc(paymentOrders.id)),
  ]);
  if (!account) notFound();

  const isAdmin = getAdminUserIds().has(id);
  return (
    <Panel active="users" admin={admin} title="Kelola pengguna" description={account.email} back={{ href: "/admin/users", label: "Semua pengguna" }}>
      <div className={styles.editGrid}>
        <section className={styles.card} aria-labelledby="account-heading">
          <div className={styles.sectionHeading}>
            <h2 id="account-heading">Informasi akun</h2>
            <Status positive={isAdmin}>{isAdmin ? "Admin" : "Pengguna"}</Status>
          </div>
          <p className={styles.cardCopy}>{account.emailVerified ? "Email terverifikasi" : "Email belum terverifikasi"}</p>
          <p className={styles.cardCopy}>Terdaftar pada <time dateTime={account.createdAt.toISOString()}>{dateFormat.format(account.createdAt)}</time></p>
          {!isAdmin || id === admin.id ? (
            <AdminForm action={updateUserName.bind(null, id)} submit="Simpan nama">
              <label className={styles.field}>Nama <input name="name" defaultValue={account.name} required maxLength={100} /></label>
            </AdminForm>
          ) : <p className={styles.cardCopy}>Nama akun: {account.name}</p>}
        </section>
        <section className={styles.card} aria-labelledby="sessions-heading">
          <div className={styles.sectionHeading}><h2 id="sessions-heading">Sesi masuk</h2></div>
          <p className={styles.cardCopy}>{activeSessions.toLocaleString("id-ID")} sesi aktif</p>
          {!isAdmin ? (
            <>
              <p className={styles.cardCopy}>Cabut semua sesi agar pengguna perlu masuk kembali di perangkatnya.</p>
              <AdminForm action={revokeUserSessions.bind(null, id)} submit="Cabut semua sesi" secondary />
            </>
          ) : <p className={styles.cardCopy}>Sesi admin dapat diakhiri oleh pemilik akun melalui menu Keluar.</p>}
        </section>
      </div>
      <section className={`${styles.card} ${styles.paymentPanel}`} aria-labelledby="payment-heading">
        <div className={styles.sectionHeading}><h2 id="payment-heading">Pembayaran</h2></div>
        <p className={styles.cardCopy}>Status Lunas pada catatan manual mengaktifkan akses sesuai paket. Status lain mencabut akses yang berasal dari catatan itu.</p>
        <details className={styles.paymentCreate}>
          <summary>Catat pembayaran manual</summary>
          <AdminForm action={createManualPayment.bind(null, id, crypto.randomUUID())} submit="Buat catatan">
            <div className={styles.field}>
              <label htmlFor="manual-payment-plan">Paket</label>
              <select id="manual-payment-plan" name="planType" defaultValue="" required>
                <option value="" disabled>Pilih paket</option>
                {Object.entries(PRICING_PLANS).map(([value, plan]) => (
                  <option key={value} value={value}>{plan.title} · {formatRupiah(plan.amount)}</option>
                ))}
              </select>
            </div>
          </AdminForm>
        </details>
        {orders.length === 0 ? <p className={styles.cardCopy}>Belum ada pembayaran tercatat.</p> : (
          <ul className={styles.paymentList}>
            {orders.map((order) => (
              <li key={order.id} className={styles.paymentRow}>
                <div>
                  <strong>{PRICING_PLANS[order.planType].title} · {formatRupiah(order.amount)}</strong>
                  <p className={styles.paymentReference}>
                    {isManualPayment(order.reference) ? "Manual" : "PayCore"} · <time dateTime={order.createdAt.toISOString()}>{dateFormat.format(order.createdAt)}</time>
                  </p>
                  <small className={styles.paymentReference}>{order.reference}</small>
                </div>
                <div><Status positive={order.status === "paid"}>{PAYMENT_STATUS_LABELS[order.status]}</Status></div>
                {isManualPayment(order.reference) ? (
                  <AdminForm action={updateManualPayment.bind(null, id, order.id)} submit="Simpan status" secondary>
                    <div className={styles.field}>
                      <label htmlFor={`status-${order.id}`}>Status pembayaran</label>
                      <select key={order.status} id={`status-${order.id}`} name="status" defaultValue={order.status}>
                        {Object.entries(PAYMENT_STATUS_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </div>
                  </AdminForm>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </Panel>
  );
}
