import Image from "next/image";
import Link from "next/link";
import { count, desc } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";
import { getGameCatalog } from "@/lib/game-catalog";
import { Panel } from "./panel";
import styles from "./admin.module.css";

export default async function AdminPage() {
  const admin = await requireAdmin();
  const db = getDb();
  const [[{ total }], newest, games] = await Promise.all([
    db.select({ total: count() }).from(user),
    db.select({ id: user.id, name: user.name, email: user.email }).from(user)
      .orderBy(desc(user.createdAt), desc(user.id)).limit(4),
    getGameCatalog(),
  ]);
  const published = games.filter((game) => game.published).length;

  return (
    <Panel active="overview" admin={admin} title="Ringkasan" description="Kelola akun pengguna dan katalog permainan Logiko.">
      <section className={styles.overview} aria-label="Statistik Logiko">
        <div className={styles.overviewBody}>
          <h2>Logiko dalam angka</h2>
          <dl className={styles.metrics}>
            <div><dt>Pengguna</dt><dd>{total.toLocaleString("id-ID")}</dd></div>
            <div><dt>Game tayang</dt><dd>{published}</dd></div>
            <div><dt>Game disembunyikan</dt><dd>{games.length - published}</dd></div>
          </dl>
        </div>
        <Image src="/mascots/kiko/kiko-menyapa.webp" width={154} height={154} alt="" className={styles.overviewMascot} loading="eager" unoptimized />
      </section>
      <div className={styles.overviewGrid}>
        <section className={styles.card} aria-labelledby="recent-heading">
          <div className={styles.sectionHeading}>
            <h2 id="recent-heading">Pengguna terbaru</h2>
            <Link href="/admin/users" className={styles.textLink}>Lihat pengguna</Link>
          </div>
          {newest.length > 0 ? (
            <ul className={styles.recentList}>
              {newest.map((account) => (
                <li key={account.id}>
                  <Link href={`/admin/users/${encodeURIComponent(account.id)}`} className={styles.textLink}>{account.name}</Link>
                  <span>{account.email}</span>
                </li>
              ))}
            </ul>
          ) : <p>Belum ada akun pengguna.</p>}
        </section>
        <section className={styles.card} aria-labelledby="catalog-heading">
          <div className={styles.sectionHeading}>
            <h2 id="catalog-heading">Katalog game</h2>
          </div>
          <p className={styles.cardCopy}>{published} dari {games.length} game tersedia untuk pemain. Atur judul, deskripsi, dan status tayang setiap game.</p>
          <Link href="/admin/games" className={styles.primaryButton}>Kelola game</Link>
        </section>
      </div>
    </Panel>
  );
}
