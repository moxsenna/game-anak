import { GameAssetIcon } from "@/components/game/assets";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { getAdminGameCatalog } from "@/lib/game-catalog";
import { saveGame } from "../../actions";
import { AdminForm } from "../../admin-form";
import { Panel, Status } from "../../panel";
import styles from "../../admin.module.css";

export default async function GamePage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const game = (await getAdminGameCatalog()).find((item) => item.id === id);
  if (!game) notFound();

  return (
    <Panel active="games" admin={admin} title="Edit game" description={game.title} back={{ href: "/admin/games", label: "Semua game" }}>
      <div className={styles.editGrid}>
        <section className={styles.card} aria-labelledby="game-settings-heading">
          <div className={styles.sectionHeading}><h2 id="game-settings-heading">Pengaturan game</h2></div>
          <AdminForm action={saveGame.bind(null, game.id)} submit="Simpan game">
            <div className={styles.field}>
              <label htmlFor="game-title">Judul</label>
              <input id="game-title" name="title" defaultValue={game.title} maxLength={80} required />
            </div>
            <div className={styles.field}>
              <label htmlFor="game-description">Deskripsi</label>
              <textarea id="game-description" name="description" rows={3} defaultValue={game.subtitle} maxLength={240} required />
            </div>
            <div className={styles.field}>
              <label htmlFor="game-publication">Publikasi</label>
              <select id="game-publication" name="publication" defaultValue={game.published ? "published" : "hidden"} aria-describedby="publication-help">
                <option value="published">Tayang</option>
                <option value="hidden">Disembunyikan</option>
              </select>
            </div>
            <p className={styles.fieldHelp} id="publication-help">Game yang disembunyikan hilang dari katalog dan tautan bermainnya berhenti berfungsi saat online.</p>
          </AdminForm>
        </section>
        <section className={styles.card} aria-labelledby="game-details-heading">
          <div className={styles.sectionHeading}><h2 id="game-details-heading">Detail game</h2></div>
          <Status positive={game.published}>{game.published ? "Tayang" : "Disembunyikan"}</Status>
          <p className={styles.cardCopy}>{game.levelIds.length} level · {game.freeLevelIds.length} level gratis</p>
          {game.published ? <Link className={styles.textLink} href={game.href}>Buka game <GameAssetIcon token="↗" /></Link> : null}
        </section>
      </div>
    </Panel>
  );
}
