import Link from "next/link";
import { WorldIcon } from "@/components/game/world-icon";
import { requireAdmin } from "@/lib/admin-auth";
import { getAdminGameCatalog } from "@/lib/game-catalog";
import { Panel, Status } from "../panel";
import styles from "../admin.module.css";

export default async function GamesPage() {
  const admin = await requireAdmin();
  const games = await getAdminGameCatalog();

  return (
    <Panel active="games" admin={admin} title="Game" description="Atur informasi dan publikasi dunia permainan Logiko.">
      <section className={styles.card} aria-label="Daftar game">
        <div className={styles.tableToolbar}>
          <strong>{games.length} game</strong>
          <span>{games.filter((game) => game.published).length} tayang</span>
        </div>
        <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Tabel game">
          <table className={styles.table}>
            <thead><tr><th scope="col">Dunia permainan</th><th scope="col" className={styles.extraColumn}>Level</th><th scope="col" className={styles.extraColumn}>Publikasi</th><th scope="col" className={styles.actionColumn}>Tindakan</th></tr></thead>
            <tbody>
              {games.map((game) => {
                const status = <Status positive={game.published}>{game.published ? "Tayang" : "Disembunyikan"}</Status>;
                return (
                  <tr key={game.id}>
                    <td>
                      <div className={styles.accountCell}>
                        <span className={styles.gameIcon} aria-hidden="true"><WorldIcon world={game.id} className={styles.gameArt} /></span>
                        <div>
                          <strong>{game.title}</strong><small>{game.subtitle}</small>
                          <div className={styles.mobileStatus}>{status}</div>
                        </div>
                      </div>
                    </td>
                    <td className={styles.extraColumn}>{game.levelIds.length}</td>
                    <td className={styles.extraColumn}>{status}</td>
                    <td><Link href={`/admin/games/${game.id}`} className={styles.textLink} aria-label={`Edit ${game.title}`}>Edit</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </Panel>
  );
}
