import { count, desc, ilike, or } from "drizzle-orm";
import Link from "next/link";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { getAdminUserIds, requireAdmin } from "@/lib/admin-auth";
import { initial, Panel, Status } from "../panel";
import styles from "../admin.module.css";

const PAGE_SIZE = 20;
const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });

function listHref(page: number, query: string) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  return params.size ? `/admin/users?${params}` : "/admin/users";
}

export default async function UsersPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const parsedPage = typeof params.page === "string" ? Number(params.page) : 1;
  const db = getDb();
  const pattern = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
  const filter = query ? or(ilike(user.name, pattern), ilike(user.email, pattern)) : undefined;
  const [{ total }] = await db.select({ total: count() }).from(user).where(filter);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Number.isSafeInteger(parsedPage) ? Math.min(Math.max(1, parsedPage), pageCount) : 1;
  const accounts = await db.select({ id: user.id, name: user.name, email: user.email, createdAt: user.createdAt })
    .from(user).where(filter).orderBy(desc(user.createdAt), desc(user.id)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE);
  const adminIds = getAdminUserIds();

  return (
    <Panel active="users" admin={admin} title="Pengguna" description="Cari akun Logiko, ubah nama, dan kelola sesi masuk.">
      <section className={styles.card} aria-label="Daftar pengguna">
        <div className={styles.tableToolbar}>
          <strong>{total.toLocaleString("id-ID")} pengguna{query ? " ditemukan" : ""}</strong>
          <form action="/admin/users" className={styles.search} role="search">
            <label className={styles.visuallyHidden} htmlFor="user-search">Cari nama atau email</label>
            <input id="user-search" name="q" type="search" defaultValue={query} maxLength={120} placeholder="Cari nama atau email" />
            <button className={styles.secondaryButton} type="submit">Cari</button>
            {query ? <Link className={styles.textLink} href="/admin/users">Reset</Link> : null}
          </form>
        </div>
        {accounts.length > 0 ? (
          <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Tabel pengguna">
            <table className={styles.table}>
              <thead><tr><th scope="col">Akun</th><th scope="col" className={styles.extraColumn}>Peran</th><th scope="col" className={styles.extraColumn}>Terdaftar</th><th scope="col" className={styles.actionColumn}>Tindakan</th></tr></thead>
              <tbody>
                {accounts.map((account) => {
                  const isAdmin = adminIds.has(account.id);
                  const status = <Status positive={isAdmin}>{isAdmin ? "Admin" : "Pengguna"}</Status>;
                  return (
                    <tr key={account.id}>
                      <td>
                        <div className={styles.accountCell}>
                          <span className={styles.avatar} aria-hidden="true">{initial(account.name)}</span>
                          <div>
                            <strong>{account.name}</strong><small>{account.email}</small>
                            <div className={styles.mobileStatus}>{status}</div>
                          </div>
                        </div>
                      </td>
                      <td className={styles.extraColumn}>{status}</td>
                      <td className={styles.extraColumn}><time dateTime={account.createdAt.toISOString()}>{dateFormat.format(account.createdAt)}</time></td>
                      <td><Link className={styles.textLink} aria-label={`Kelola akun ${account.name}`} href={`/admin/users/${encodeURIComponent(account.id)}`}>Kelola</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : <p className={styles.empty}>{query ? "Nama atau email tersebut tidak ditemukan." : "Belum ada pengguna terdaftar."}</p>}
        {pageCount > 1 ? (
          <nav className={styles.pagination} aria-label="Halaman pengguna">
            {page > 1 ? <Link className={styles.secondaryButton} href={listHref(page - 1, query)}>Sebelumnya</Link> : null}
            <span>Halaman {page} dari {pageCount}</span>
            {page < pageCount ? <Link className={styles.secondaryButton} href={listHref(page + 1, query)}>Berikutnya</Link> : null}
          </nav>
        ) : null}
      </section>
    </Panel>
  );
}
